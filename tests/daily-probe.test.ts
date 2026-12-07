import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { MessageBatch, ScheduledController } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CatalogD1, SqlValue } from "@/lib/data";
import { classifyMainland, checkMainland, verifiedControlNodes } from "@/lib/globalping";
import { checkIntervalMs, workerDispatchIntervalMs } from "@/lib/health-schedule";
import { createWorker, type WorkerEnv } from "@/lib/worker-handler";

const now = Math.floor(Date.now() / workerDispatchIntervalMs) * workerDispatchIntervalMs;
const control = [
  { country: "CN", city: "Xi'an", asn: 4134 },
  { country: "CN", city: "Shanghai", asn: 4837 },
  { country: "CN", city: "Guangzhou", asn: 9808 },
  { country: "JP", city: "Tokyo", asn: 2516 },
].map((probe) => ({ probe, result: { status: "finished", statusCode: 200, rawBody: "<title>Website</title>" } }));
const failed = { status: "failed", statusCode: null, rawBody: null, rawOutput: "read ECONNRESET" };
const verified = { id: "control-id-01", nodes: verifiedControlNodes(control) };
const chinaDown = control.map((row) => row.probe.country === "CN" ? { probe: row.probe, result: failed } : row);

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

function stubApi(target: Parameters<typeof classifyMainland>[1], limited?: "control" | "target", token?: string) {
  const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith("https://cloudflare-dns.com/")) return Response.json({ Status: 0, Answer: [{ type: 1, data: "1.1.1.1" }] });
    if (url.startsWith("https://api.globalping.io/")) {
      expect(new Headers(init?.headers).get("Authorization")).toBe(token ? `Bearer ${token}` : null);
    }
    if (url === "https://api.globalping.io/v1/measurements") {
      const input = JSON.parse(String(init?.body));
      if (input.target === "example.com") expect(input).toMatchObject({ locations: [{ magic: "control-id-01", limit: 4 }], measurementOptions: { request: { path: "/page", query: "lang=zh" } } });
      else expect(input.measurementOptions.request.path).toBe("/robots.txt");
      if (limited === (input.target === "example.com" ? "target" : "control")) {
        return new Response(null, { status: 429, headers: { "Retry-After": "3600" } });
      }
      return Response.json({ id: input.target === "example.com" ? "target-id-01" : "control-id-01", probesCount: 4 });
    }
    if (url.endsWith("control-id-01")) return Response.json({ status: "finished", results: control });
    if (url.endsWith("target-id-01")) return Response.json({ status: "finished", results: target });
    if (url.startsWith("https://example.com/")) return new Response(null, { status: 403 });
    throw new Error(`Unexpected request ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("每日官网探测", () => {
  it("对照正常时判定通畅、部分直连和连接失败，对照异常或缺节点保留原结论", () => {
    expect(classifyMainland(verified.nodes, control).status).toBe("ACCESSIBLE");
    expect(classifyMainland(verified.nodes, [control[0], ...chinaDown.slice(1)]).status).toBe("PARTIAL");
    expect(classifyMainland(verified.nodes, chinaDown).status).toBe("INACCESSIBLE");
    expect(classifyMainland(verifiedControlNodes(chinaDown), chinaDown).status).toBeNull();
    expect(classifyMainland(verified.nodes, chinaDown.slice(1)).status).toBeNull();
    const captcha = { probe: control[3].probe, result: { status: "finished", statusCode: 200, rawBody: "<title>Human Verification</title>" } };
    expect(verifiedControlNodes([...control.slice(0, 3), captcha])).toBeNull();
    expect(classifyMainland(verified.nodes, [...chinaDown.slice(0, 3), captcha]).status).toBe("INACCESSIBLE");
  });

  it("目标站返回 403 也算连通，对照站返回 403 仍视为异常", () => {
    const deniedTokyo = { probe: control[3].probe, result: { status: "finished", statusCode: 403 } };
    const deniedMainland = { ...deniedTokyo, probe: control[0].probe };
    expect(verifiedControlNodes([...control.slice(0, 3), deniedTokyo])).toBeNull();
    expect(classifyMainland(verified.nodes, [...chinaDown.slice(0, 3), deniedTokyo])).toMatchObject({
      status: "INACCESSIBLE",
      summary: expect.stringContaining("境外对照 Tokyo HTTP 403"),
    });
    expect(classifyMainland(verified.nodes, [deniedMainland, ...chinaDown.slice(1)]).status).toBe("PARTIAL");
    expect(classifyMainland(verified.nodes, [deniedMainland, ...control.slice(1)]).status).toBe("ACCESSIBLE");
  });

  it("新增资源派发两种首测，重复派发或 24 小时内不多测", async () => {
    const { db, d1 } = fixture();
    try {
      const fetch = stubApi(control, undefined, "test-token");
      const pending: { body: unknown }[] = [];
      const env = { DB: d1, GLOBALPING_TOKEN: "test-token", PROBES: { sendBatch: async (jobs: typeof pending) => pending.push(...jobs) } } as unknown as WorkerEnv;
      const worker = createWorker(async () => new Response(null));
      const event = (scheduledTime: number) => ({ scheduledTime }) as ScheduledController;
      await worker.scheduled(event(now), env);
      await worker.scheduled(event(now), env);
      expect(pending.map((job) => job.body)).toEqual([{ siteId: 1, round: now, kind: "online" }, { siteId: 1, round: now, kind: "mainland", control: verified }]);
      const ack = vi.fn(), retry = vi.fn();
      await worker.queue({ messages: pending.splice(0).map(({ body }) => ({ body, ack, retry })) } as unknown as Parameters<typeof worker.queue>[0] & MessageBatch, env);
      expect(ack).toHaveBeenCalledTimes(2);
      expect(retry).not.toHaveBeenCalled();
      expect(fetch.mock.calls.filter(([url]) => String(url).endsWith("/control-id-01"))).toHaveLength(1);
      expect(db.prepare("SELECT health_status, mainland_access_status FROM sites").get()).toMatchObject({ health_status: "UP", mainland_access_status: "ACCESSIBLE" });
      await worker.scheduled(event(now + workerDispatchIntervalMs), env);
      expect(pending).toHaveLength(0);
      await worker.scheduled(event(now + checkIntervalMs), env);
      expect(pending).toHaveLength(2);
    } finally { db.close(); }
  });

  it.each(["control", "target"] as const)("Globalping %s 限流时按重试时间恢复，不修改直连结论", async (limited) => {
    const { db, d1 } = fixture();
    vi.useFakeTimers();
    vi.setSystemTime(now);
    try {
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
      expect(pending.map(({ body }) => body)).toEqual([{ siteId: 1, round: Date.now(), kind: "online" }]);
      vi.setSystemTime(now + 3_600_000);
      stubApi(control);
      pending.length = 0;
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
