import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { MessageBatch, ScheduledController } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkFromCloudflare } from "@/lib/cloudflare-probe";
import type { CatalogD1, SqlValue } from "@/lib/data";
import { classifyMainland, checkMainland, verifiedControlNodes } from "@/lib/globalping";
import { checkIntervalMs, workerDispatchIntervalMs } from "@/lib/health-schedule";
import { createWorker, type WorkerEnv } from "@/lib/worker-handler";

const now = Math.floor(Date.now() / workerDispatchIntervalMs) * workerDispatchIntervalMs;
const control = [
  { country: "CN", city: "Xi'an", asn: 4134 },
  { country: "CN", city: "Shanghai", asn: 4837 },
  { country: "CN", city: "Guangzhou", asn: 9808 },
].map((probe) => ({ probe, result: { status: "finished", statusCode: 200, rawBody: "<title>Website</title>" } }));
const failed = { status: "failed", statusCode: null, rawBody: null, rawOutput: "read ECONNRESET" };
const verified = { id: "control-id-01", nodes: verifiedControlNodes(control) };
const chinaDown = control.map((row) => ({ probe: row.probe, result: failed }));

function fixture() {
  const db = new DatabaseSync(":memory:");
  const migrations = new URL("../db/migrations/", import.meta.url);
  for (const file of readdirSync(migrations).sort()) db.exec(readFileSync(new URL(file, migrations), "utf8"));
  db.exec(`INSERT INTO categories (id, name, color, icon) VALUES (1, 'Example', '#000', 'book');
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id)
    VALUES (1, 'example', 'Example', 'https://example.com/page?lang=zh', 'Short', 'Long', 1);
    UPDATE probe_dispatch_slot SET scheduled_at = 0;`);

  const adapt = (query: string, values: SqlValue[] = []) => ({
    bind: (...args: SqlValue[]) => adapt(query, args),
    all: async () => ({ results: db.prepare(query).all(...values) }),
    execute() {
      const stmt = db.prepare(query);
      if (stmt.columns().length) return { results: stmt.all(...values), meta: { changes: 0, last_row_id: 0 } };
      const { changes, lastInsertRowid } = stmt.run(...values);
      return { results: [], meta: { changes: Number(changes), last_row_id: Number(lastInsertRowid) } };
    },
  });
  const d1 = { prepare: adapt, batch: async (statements: ReturnType<typeof adapt>[]) => statements.map((stmt) => stmt.execute()) } as unknown as CatalogD1;
  return { db, d1 };
}

function stubApi(target: Parameters<typeof classifyMainland>[1], limited?: "control" | "target", token?: string, controlRows: Parameters<typeof verifiedControlNodes>[0] = control) {
  const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith("https://cloudflare-dns.com/")) return Response.json({ Status: 0, Answer: [{ type: 1, data: "1.1.1.1" }] });
    if (url.startsWith("https://api.globalping.io/")) {
      expect(new Headers(init?.headers).get("Authorization")).toBe(token ? `Bearer ${token}` : null);
    }
    if (url === "https://api.globalping.io/v1/measurements") {
      const input = JSON.parse(String(init?.body));
      if (input.target === "example.com") expect(input).toMatchObject({ locations: [{ magic: "control-id-01", limit: 3 }], measurementOptions: { request: { path: "/page", query: "lang=zh" } } });
      else {
        expect(input.measurementOptions.request.path).toBe("/robots.txt");
        expect(input.locations).toEqual([
          { magic: "CN+AS4134+eyeball-network", limit: 1 },
          { magic: "CN+AS4837+eyeball-network", limit: 1 },
          { magic: expect.stringMatching(/^CN\+AS(9808|56041)\+eyeball-network$/), limit: 1 },
        ]);
      }
      if (limited === (input.target === "example.com" ? "target" : "control")) {
        return new Response(null, { status: 429, headers: { "Retry-After": "3600" } });
      }
      return Response.json({ id: input.target === "example.com" ? "target-id-01" : "control-id-01", probesCount: 3 });
    }
    if (url.endsWith("control-id-01")) return Response.json({ status: "finished", results: controlRows });
    if (url.endsWith("target-id-01")) return Response.json({ status: "finished", results: target });
    if (url.startsWith("https://example.com/")) return new Response(null, { status: 403 });
    throw new Error(`Unexpected request ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("每日官网探测", () => {
  it("使用本站自动探测的 HTTP 回应判定大陆连通性", () => {
    expect(classifyMainland(verified.nodes, control, 200).status).toBe("ACCESSIBLE");
    expect(classifyMainland(verified.nodes, [control[0], ...chinaDown.slice(1)], 200).status).toBe("PARTIAL");
    expect(classifyMainland(verified.nodes, chinaDown, 403)).toMatchObject({
      status: "INACCESSIBLE",
      summary: expect.stringContaining("本站自动探测（Cloudflare）HTTP 403"),
    });
    expect(classifyMainland(verified.nodes, chinaDown, 0)).toMatchObject({
      status: null,
      summary: expect.stringContaining("本站自动探测（Cloudflare）未连通"),
    });
    expect(classifyMainland(verified.nodes, chinaDown.slice(1), 200).status).toBeNull();
    const denied = { probe: control[0].probe, result: { status: "finished", statusCode: 403 } };
    expect(verifiedControlNodes([denied, ...control.slice(1)])).toEqual(verified.nodes);
    expect(classifyMainland(verified.nodes, [denied, ...chinaDown.slice(1)], 200).status).toBe("PARTIAL");
    const captcha = { probe: control[0].probe, result: { status: "finished", statusCode: 200, rawBody: "<title>Human Verification</title>" } };
    expect(verifiedControlNodes([captcha, ...control.slice(1)])).toEqual(verified.nodes);
  });

  it("首测先记录本站在线结果，下一批使用该结果且不再发起目标 HTTP 请求", async () => {
    const { db, d1 } = fixture();
    try {
      const fetch = stubApi(control, undefined, "test-token");
      const pending: { body: unknown }[] = [];
      const env = { DB: d1, GLOBALPING_TOKEN: "test-token", PROBES: { sendBatch: async (jobs: typeof pending) => pending.push(...jobs) } } as unknown as WorkerEnv;
      const worker = createWorker(async () => new Response(null));
      const event = (scheduledTime: number) => ({ scheduledTime }) as ScheduledController;
      const ack = vi.fn(), retry = vi.fn();
      const consume = () => worker.queue({ messages: pending.splice(0).map(({ body }) => ({ body, ack, retry })) } as unknown as Parameters<typeof worker.queue>[0] & MessageBatch, env);
      await worker.scheduled(event(now), env);
      await worker.scheduled(event(now), env);
      expect(pending.map((job) => job.body)).toEqual([{ siteId: 1, round: now, kind: "online" }]);
      await consume();
      expect(db.prepare("SELECT health_status, health_auto_http_status FROM sites").get()).toMatchObject({ health_status: "UP", health_auto_http_status: 403 });
      const targetCalls = () => fetch.mock.calls.filter(([url]) => String(url).startsWith("https://example.com/"));
      const onlineCalls = targetCalls().length;
      const round = now + workerDispatchIntervalMs;
      vi.useFakeTimers();
      vi.setSystemTime(round);
      await worker.scheduled(event(round), env);
      expect(pending.map(({ body }) => body)).toEqual([{ siteId: 1, round, kind: "mainland", control: verified }]);
      expect(db.prepare("SELECT self_mainland_checked_at FROM probe_dispatch_slot").get())
        .toMatchObject({ self_mainland_checked_at: new Date(round).toISOString() });
      await consume();
      expect(ack).toHaveBeenCalledTimes(2);
      expect(retry).not.toHaveBeenCalled();
      expect(targetCalls()).toHaveLength(onlineCalls);
      expect(db.prepare("SELECT mainland_access_status FROM sites").get()).toMatchObject({ mainland_access_status: "ACCESSIBLE" });
      await worker.scheduled(event(round + workerDispatchIntervalMs), env);
      expect(pending).toHaveLength(0);
      await worker.scheduled(event(now + checkIntervalMs), env);
      expect(pending.map(({ body }) => body)).toEqual([{ siteId: 1, round: now + checkIntervalMs, kind: "online" }]);
    } finally { vi.useRealTimers(); db.close(); }
  });

  it("共享对照未通过时不派发目标，也不消耗资源的每日探测轮次", async () => {
    const { db, d1 } = fixture();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      db.prepare("UPDATE sites SET health_auto_http_status = 200, health_last_auto_round = ?").run(now);
      const lastConfirmed = new Date(now - checkIntervalMs).toISOString();
      db.prepare("UPDATE probe_dispatch_slot SET self_mainland_checked_at = ?").run(lastConfirmed);
      stubApi(control, undefined, undefined, [chinaDown[0], ...control.slice(1)]);
      const sendBatch = vi.fn();
      const env = { DB: d1, PROBES: { sendBatch } } as unknown as WorkerEnv;
      const worker = createWorker(async () => new Response(null));
      vi.useFakeTimers();
      vi.setSystemTime(now);
      await worker.scheduled({ scheduledTime: now } as ScheduledController, env);
      expect(sendBatch).not.toHaveBeenCalled();
      expect(db.prepare("SELECT self_mainland_checked_at FROM probe_dispatch_slot").get())
        .toMatchObject({ self_mainland_checked_at: lastConfirmed });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("4134 Xi'an: failed"));

      await checkMainland(d1, 1, now, { id: verified.id, nodes: null }, []);
      expect(db.prepare("SELECT mainland_last_auto_round, mainland_probe_summary FROM sites").get())
        .toMatchObject({ mainland_last_auto_round: 0, mainland_probe_summary: null });

      stubApi(control);
      const next = now + workerDispatchIntervalMs;
      vi.setSystemTime(next);
      await worker.scheduled({ scheduledTime: next } as ScheduledController, env);
      expect(sendBatch).toHaveBeenCalledWith([{ body: { siteId: 1, round: next, kind: "mainland", control: verified } }]);
    } finally { warn.mockRestore(); vi.useRealTimers(); db.close(); }
  });

  it("手动在线探测和过期自动结果均不能替代近期的自动探测", async () => {
    const { db, d1 } = fixture();
    try {
      const fetch = stubApi(chinaDown);
      await checkFromCloudflare(d1, 1, []);
      expect(db.prepare("SELECT health_status, health_auto_http_status FROM sites").get()).toMatchObject({ health_status: "UP", health_auto_http_status: null });
      const calls = fetch.mock.calls.length;
      await checkMainland(d1, 1, now, verified, []);
      db.prepare("UPDATE sites SET health_auto_http_status = 200, health_last_auto_round = ?").run(now - checkIntervalMs);
      await checkMainland(d1, 1, now, verified, []);
      expect(fetch).toHaveBeenCalledTimes(calls);
      expect(db.prepare("SELECT mainland_access_status, mainland_last_auto_round FROM sites").get()).toMatchObject({ mainland_access_status: "UNTESTED", mainland_last_auto_round: 0 });
    } finally { db.close(); }
  });

  it.each(["control", "target"] as const)("Globalping %s 限流时按重试时间恢复，不修改直连结论", async (limited) => {
    const { db, d1 } = fixture();
    vi.useFakeTimers();
    vi.setSystemTime(now);
    try {
      db.prepare("UPDATE sites SET health_auto_http_status = 403, health_last_auto_round = ?").run(now);
      const fetch = stubApi(control, limited);
      const worker = createWorker(async () => new Response(null));
      const pending: { body: unknown }[] = [];
      const env = { DB: d1, PROBES: { sendBatch: async (jobs: typeof pending) => pending.push(...jobs) } } as unknown as WorkerEnv;
      const scheduled = (scheduledTime: number) => worker.scheduled({ scheduledTime } as ScheduledController, env);
      await scheduled(now);
      if (limited === "target") await checkMainland(d1, 1, now, verified, []);
      const calls = fetch.mock.calls.length;
      expect(db.prepare("SELECT mainland_retry_at FROM probe_dispatch_slot").get()).toMatchObject({ mainland_retry_at: now + 3_600_000 });
      expect(db.prepare("SELECT mainland_access_status, mainland_last_auto_round FROM sites").get()).toMatchObject({ mainland_access_status: "UNTESTED", mainland_last_auto_round: 0 });
      pending.length = 0;
      vi.setSystemTime(now + workerDispatchIntervalMs);
      await scheduled(Date.now());
      expect(fetch).toHaveBeenCalledTimes(calls);
      expect(pending).toHaveLength(0);
      vi.setSystemTime(now + 3_600_000);
      stubApi(control);
      await scheduled(Date.now());
      expect(pending.map(({ body }) => body)).toContainEqual({ siteId: 1, round: Date.now(), kind: "mainland", control: verified });
      await checkMainland(d1, 1, Date.now(), verified, []);
      expect(db.prepare("SELECT mainland_access_status, mainland_last_auto_round FROM sites").get()).toMatchObject({ mainland_access_status: "ACCESSIBLE", mainland_last_auto_round: Date.now() });
    } finally {
      vi.useRealTimers();
      db.close();
    }
  });

  it.each([false, true])("首轮即写入不可直连并保留人工覆盖（人工：%s）", async (manual) => {
    const { db, d1 } = fixture();
    try {
      if (manual) db.exec("UPDATE sites SET mainland_access_status = 'ACCESSIBLE', availability_status = 'DIRECT', mainland_access_manual = 1");
      db.prepare("UPDATE sites SET health_auto_http_status = 403, health_last_auto_round = ?").run(now);
      const fetch = stubApi(chinaDown);
      await checkMainland(d1, 1, now, verified, []);
      const calls = fetch.mock.calls.length;
      await checkMainland(d1, 1, now, verified, []);
      expect(fetch).toHaveBeenCalledTimes(calls);
      expect(db.prepare(`SELECT mainland_access_status, availability_status, mainland_auto_status,
        mainland_auto_checked_at = mainland_probe_checked_at AS recorded FROM sites`).get()).toMatchObject({
        mainland_access_status: manual ? "ACCESSIBLE" : "INACCESSIBLE",
        availability_status: manual ? "DIRECT" : "BLOCKED",
        mainland_auto_status: "INACCESSIBLE",
        recorded: 1,
      });
    } finally { db.close(); }
  });

  it.each([false, true])("补录旧规则下最近的有效失败（人工：%s）", (manual) => {
    const { db } = fixture();
    try {
      if (manual) db.exec("UPDATE sites SET mainland_access_status = 'ACCESSIBLE', availability_status = 'DIRECT', mainland_access_manual = 1");
      const checkedAt = "2026-12-07T04:01:45.946Z";
      db.prepare("UPDATE sites SET mainland_probe_failures = 1, mainland_probe_checked_at = ?").run(checkedAt);
      db.exec(readFileSync(new URL("../db/migrations/0039_single_round_mainland_access.sql", import.meta.url), "utf8"));
      expect(db.prepare(`SELECT mainland_access_status, availability_status, availability_checked_at,
        mainland_auto_status, mainland_auto_checked_at FROM sites`).get()).toMatchObject({
        mainland_access_status: manual ? "ACCESSIBLE" : "INACCESSIBLE",
        availability_status: manual ? "DIRECT" : "BLOCKED",
        availability_checked_at: manual ? null : checkedAt,
        mainland_auto_status: "INACCESSIBLE",
        mainland_auto_checked_at: checkedAt,
      });
    } finally { db.close(); }
  });
});

it("旧对照异常优先补测，未知结果分档退避，成功后恢复每日一次", async () => {
  const { db, d1 } = fixture();
  try {
    db.prepare(`UPDATE sites SET health_last_auto_round=?, health_auto_http_status=200, mainland_last_auto_round=?, mainland_probe_summary='对照探针异常，待复测'`).run(now, now - 900000);
    stubApi(control.slice(1));
    let round = now;
    for (const minutes of [15, 60, 360]) {
      await checkMainland(d1, 1, round, verified, []);
      const next = round + minutes * 60000;
      await checkMainland(d1, 1, next - workerDispatchIntervalMs, verified, []);
      expect(db.prepare('SELECT mainland_last_auto_round FROM sites').get()).toMatchObject({ mainland_last_auto_round: round });
      round = next;
    }
    stubApi(control);
    await checkMainland(d1, 1, round, verified, []);
    await checkMainland(d1, 1, round + 3600000, verified, []);
    expect(db.prepare('SELECT mainland_last_auto_round, mainland_probe_failures, mainland_access_status FROM sites').get()).toMatchObject({mainland_last_auto_round:round,mainland_probe_failures:0,mainland_access_status:'ACCESSIBLE'});
  } finally { db.close(); }
});

it('每轮最多五个队列任务，未出结果的站点先补测', async () => {
  const { db, d1 } = fixture();
  try {
    for (let id=2; id<=10; id++) db.prepare(`INSERT INTO sites (id,slug,name_zh,url,short_description,description,category_id) VALUES (?,?, 'Site', ?, 'Short', 'Long',1)`).run(id,`site-${id}`,`https://example.com/${id}`);
    db.prepare(`UPDATE sites SET health_last_auto_round=?,health_auto_http_status=200,mainland_access_status='ACCESSIBLE' WHERE id<=5`).run(now);
    db.prepare(`UPDATE sites SET mainland_access_status='UNTESTED', mainland_last_auto_round=?, mainland_probe_summary='对照探针异常，待复测' WHERE id=1`).run(now-900000);
    stubApi(control);
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const sendBatch=vi.fn();
    await createWorker(async()=>new Response(null)).scheduled({scheduledTime:now} as ScheduledController,{DB:d1,PROBES:{sendBatch}} as unknown as WorkerEnv);
    expect(sendBatch.mock.calls.map(([jobs])=>jobs.length)).toEqual([3,2]);
    expect(sendBatch.mock.calls[1][0][0].body.siteId).toBe(1);
  } finally { vi.useRealTimers(); db.close(); }
});

it('接受备用移动节点，拒绝同一运营商替代其他运营商', () => {
  const alternate = { ...control[2], probe: { ...control[2].probe, asn: 56041, city: 'Ningbo' } };
  const rows = [control[0], control[1], alternate];
  expect(classifyMainland(verifiedControlNodes(rows), rows, 200).status).toBe('ACCESSIBLE');
  expect(verifiedControlNodes([control[0], control[2], alternate])).toBeNull();
  expect(classifyMainland(verified.nodes, rows, 200).status).toBeNull();
});
