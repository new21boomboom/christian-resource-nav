import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { MessageBatch, ScheduledController } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkFromCloudflare } from "@/lib/cloudflare-probe";
import type { CatalogD1, SqlValue } from "@/lib/data";
import { verifyOverseas, classifyMainland, checkMainland, verifiedControlNodes, startMainlandControl } from "@/lib/globalping";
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
    if (url === "https://api.globalping.io/v1/probes") return Response.json([]);
    if (url === "https://api.globalping.io/v1/measurements") {
      const input = JSON.parse(String(init?.body));
      expect(input.measurementOptions.request.headers).toMatchObject({ Range: "bytes=0-2047", "Accept-Encoding": "identity" });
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
  it("只平均同轮三网 HTTP 总耗时，错误响应有标记，换网址清除耗时", async () => {
    const rows = control.map(({ probe, result }, i) => ({
      probe, result: { ...result, statusCode: i === 1 ? 403 : 206, timings: { total: [101, 200, 301][i] } },
    }));
    expect(classifyMainland(verified.nodes, [control[0], ...rows.slice(1)], 200).averageMs).toBeNull();
    expect(classifyMainland(verified.nodes, [chinaDown[0], ...rows.slice(1)], 200).averageMs).toBeNull();
    const truncated = { ...rows[0], result: { ...rows[0].result, status: "failed", rawOutput: "unexpected end of file" } };
    expect(classifyMainland(verified.nodes, [truncated, ...rows.slice(1)], 200).averageMs).toBeNull();
    const { db, d1 } = fixture();
    try {
      stubApi([rows[2], rows[0], rows[1]]);
      db.prepare("UPDATE sites SET health_last_auto_round = ?, health_auto_http_status = 200").run(now);
      await checkMainland(d1, 1, now, verified, []);
      const read = () => db.prepare("SELECT mainland_avg_ms, mainland_http_error, mainland_probe_summary FROM sites").get();
      expect(read()).toMatchObject({ mainland_avg_ms: 201, mainland_http_error: 403,
        mainland_probe_summary: expect.stringMatching(/移动 .*301 ms.*电信 .*101 ms.*联通 .*200 ms/) });
      const history = db.prepare("SELECT * FROM mainland_history");
      expect(history.all()).toMatchObject([{ telecom: 206, unicom: 403, mobile: 206,
        telecom_ms: 101, unicom_ms: 200, mobile_ms: 301 }]);
      db.exec("UPDATE sites SET url = 'https://example.org/'");
      expect(history.all()).toEqual([]);
      expect(read()).toEqual({ mainland_avg_ms: null, mainland_http_error: null, mainland_probe_summary: null });
    } finally { db.close(); }
  });

  it("使用本站自动探测的 HTTP 回应判定大陆连通性", () => {
    expect(classifyMainland(verified.nodes, control, 200).status).toBe("ACCESSIBLE");
    expect(classifyMainland(verified.nodes, [control[0], ...chinaDown.slice(1)], 200).status).toBe("PARTIAL");
    expect(classifyMainland(verified.nodes, chinaDown, 403)).toMatchObject({
      status: "INACCESSIBLE",
      summary: expect.stringContaining("本站自动探测HTTP 403"),
    });
    expect(classifyMainland(verified.nodes, chinaDown, 0)).toMatchObject({
      status: null,
      summary: expect.stringContaining("本站自动探测未连通"),
    });
    expect(classifyMainland(verified.nodes, chinaDown.slice(1), 200).status).toBeNull();
    const denied = { probe: control[0].probe, result: { status: "finished", statusCode: 403 } };
    expect(verifiedControlNodes([denied, ...control.slice(1)])).toEqual(verified.nodes);
    expect(classifyMainland(verified.nodes, [denied, ...chinaDown.slice(1)], 200).status).toBe("PARTIAL");
    const captcha = { probe: control[0].probe, result: { status: "finished", statusCode: 200, rawBody: "<title>Human Verification</title>" } };
    expect(verifiedControlNodes([captcha, ...control.slice(1)])).toEqual(verified.nodes);
  });

  it("香港第三次失败才启用境外复核，成功后允许大陆重新判定", async () => {
    const { db, d1 } = fixture();
    const probe = vi.fn(async () => ({ httpStatus: null, errorMessage: "timeout", durationMs: 1, finalUrl: null }));
    const verify = vi.fn(async () => 206);
    vi.useFakeTimers();
    try {
      db.prepare("UPDATE sites SET mainland_last_auto_round=?").run(now);
      for (const minutes of [0, 15, 75]) {
        const round = now + minutes * 60000;
        vi.setSystemTime(round);
        await checkFromCloudflare(d1, 1, [], round, probe, verify);
        expect(verify).toHaveBeenCalledTimes(minutes === 75 ? 1 : 0);
      }
      expect(db.prepare("SELECT health_status,health_auto_http_status,health_consecutive_failures,mainland_last_auto_round FROM sites").get())
        .toMatchObject({ health_status: "UP", health_auto_http_status: 206, health_consecutive_failures: 0, mainland_last_auto_round: 0 });
      db.exec("UPDATE sites SET health_consecutive_failures=2,health_last_auto_round=0");
      expect((await checkFromCloudflare(d1, 1, [], now, probe, async () => null))?.healthStatus).toBe("UP");
      db.exec("UPDATE sites SET health_last_auto_round=0");
      expect((await checkFromCloudflare(d1, 1, [], now, probe, async () => 0))?.healthStatus).toBe("DOWN");
    } finally { vi.useRealTimers(); db.close(); }
  });

  it("备用模式跨日保留，香港恢复或更换主网址后退出", async () => {
    const { db, d1 } = fixture();
    const offline = async () => ({ httpStatus: null, errorMessage: "timeout", durationMs: 1, finalUrl: null });
    const online = async () => ({ httpStatus: 200, errorMessage: null, durationMs: 1, finalUrl: null });
    const verify = vi.fn(async (_url: string, _remembered: boolean): Promise<number | null> => 206);
    const flag = () => db.prepare("SELECT health_overseas_fallback AS active FROM sites").get()?.active;
    vi.useFakeTimers();
    try {
      db.exec("UPDATE sites SET health_consecutive_failures=2");
      for (let day=0; day<5; day++) {
        const round = now + day * checkIntervalMs;
        vi.setSystemTime(round);
        if (day === 1) verify.mockResolvedValueOnce(null);
        await checkFromCloudflare(d1, 1, [], round, day === 3 ? online : offline, verify);
        expect(flag()).toBe(day < 3 ? 1 : 0);
      }
      expect(verify.mock.calls.map(call => call[1])).toEqual([false, true, true]);
      db.exec("UPDATE sites SET health_overseas_fallback=1; UPDATE sites SET url='https://example.net/'");
      expect(flag()).toBe(0);
    } finally { vi.useRealTimers(); db.close(); }
  });

  it("备用模式先查新加坡，再查日本和美国，三地失败才分组对照", async () => {
    const { db, d1 } = fixture();
    const calls: string[] = [];
    const measurements = new Map<string, string[]>();
    let up = "SG";
    const api = vi.fn(async (input: string | URL, init?: RequestInit) => {
      if (String(input).includes("cloudflare-dns.com")) return Response.json({ Status: 0, Answer: [{type: 1, data: "1.1.1.1"}] });
      if (init?.method === "POST") {
        const { locations } = JSON.parse(String(init.body));
        const prior = locations[0].magic;
        const countries = prior ? measurements.get(prior)! : locations.map((l: {country: string}) => l.country);
        calls.push(prior ? "control-" + locations[0].limit : countries.join(","));
        const id = (prior ? "control-" : "website-") + calls.length;
        measurements.set(id, countries);
        return Response.json({id, probesCount:countries.length});
      }
      const id = String(input).split("/").pop()!;
      return Response.json({status:"finished", results:measurements.get(id)!.map(country => ({
        probe:{country,city:country,asn:1}, result:country === up || id.startsWith("control-") ? control[0].result : failed
      }))});
    });
    vi.stubGlobal("fetch", api);
    const run = () => verifyOverseas(d1, "https://example.com/", [], "test", true);
    try {
      expect(await run()).toBe(200);
      expect(calls.splice(0)).toEqual(["SG"]);
      up = "JP";
      expect(await run()).toBe(200);
      expect(calls.splice(0)).toEqual(["SG","JP,US"]);
      up = "";
      expect(await run()).toBe(0);
      expect(calls).toEqual(["SG","JP,US","control-1","control-2"]);
    } finally { db.close(); }
  });

  it("境外任一节点有响应即在线，全部失败须同节点对照通过，限流时不再提交", async () => {
    const { db, d1 } = fixture();
    const nodes = control.map((row, i) => ({ ...row, probe: { ...row.probe, country: ["US","JP","SG"][i] } }));
    const down = nodes.map(row => ({ ...row, result: failed }));
    let target: Parameters<typeof classifyMainland>[1] = down;
    let checks = nodes;
    let limited = false;
    const api = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("cloudflare-dns.com")) return Response.json({ Status: 0, Answer: [{type: 1, data: "1.1.1.1"}] });
      if (limited) return new Response(null, {status:429,headers:{"Retry-After":"900"}});
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        const isTarget = body.target === "example.com";
        expect(body.locations).toEqual(isTarget ? ["US","JP","SG"].map(country => ({country,limit:1})) : [{magic:"target-id-01",limit:3}]);
        return Response.json({id: isTarget ? "target-id-01" : "control-id-01", probesCount:3});
      }
      return Response.json({status:"finished",results:url.endsWith("target-id-01") ? target : checks});
    });
    vi.stubGlobal("fetch", api);
    const run = () => verifyOverseas(d1, "https://example.com/", [], "test");
    try {
      expect(await run()).toBe(0);
      checks = nodes.slice(1);
      expect(await run()).toBeNull();
      target = [down[0], nodes[1], down[2]];
      expect(await run()).toBe(200);
      target = down.slice(1);
      expect(await run()).toBeNull();
      limited = true;
      expect(await run()).toBeNull();
      api.mockClear();
      expect(await run()).toBeNull();
      expect(api).not.toHaveBeenCalled();
    } finally { db.close(); }
  });

  it("过期的快速复测不会被刚到期的日常任务挤出队列", async () => {
    const { db, d1 } = fixture();
    try {
      db.prepare("UPDATE sites SET health_consecutive_failures=1, health_last_auto_round=? WHERE id=1").run(now-1200000);
      for (let id=2; id<=4; id++) db.prepare(`INSERT INTO sites
        (id,slug,name_zh,url,short_description,description,category_id,health_status,health_last_auto_round)
        VALUES (?,?,'Site',?,'Short','Long',1,'UP',?)`).run(id,"site-"+id,"https://example.com/"+id,now-checkIntervalMs);
      const sendBatch = vi.fn();
      await createWorker(async () => new Response(null)).scheduled({ scheduledTime: now } as ScheduledController,
        { DB: d1, PROBES: { sendBatch } } as unknown as WorkerEnv);
      expect(sendBatch.mock.calls[0][0]).toHaveLength(3);
      expect(sendBatch.mock.calls[0][0][0].body.siteId).toBe(1);
    } finally { db.close(); }
  });

  it("首次失败后 15 分钟和 1 小时复测，第三次失败后恢复每日探测", async () => {
    const { db, d1 } = fixture();
    const probe = vi.fn(async () => ({ httpStatus: null, errorMessage: "timeout", durationMs: 1, finalUrl: null }));
    vi.useFakeTimers();
    try {
      for (const [minutes, status] of [[0, "UNKNOWN"], [10, null], [15, "UNKNOWN"], [70, null], [75, "DOWN"], [90, null], [1515, "DOWN"]] as const) {
        const round = now + minutes * 60000;
        vi.setSystemTime(round);
        const result = await checkFromCloudflare(d1, 1, [], round, probe);
        expect(result?.healthStatus ?? null).toBe(status);
        expect(await checkFromCloudflare(d1, 1, [], round, probe)).toBeNull();
      }
      expect(probe).toHaveBeenCalledTimes(4);
    } finally { vi.useRealTimers(); db.close(); }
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
  const now = Date.parse("2027-01-02T02:00:00Z");
  vi.useFakeTimers();
  try {
    db.prepare(`UPDATE sites SET health_last_auto_round=?, health_auto_http_status=200, mainland_last_auto_round=?, mainland_probe_summary='对照探针异常，待复测'`).run(now, now - 900000);
    stubApi(control.slice(1));
    let round = now;
    for (const minutes of [15, 60, 360]) {
      vi.setSystemTime(round);
      await checkMainland(d1, 1, round, verified, []);
      const next = round + minutes * 60000;
      await checkMainland(d1, 1, next - workerDispatchIntervalMs, verified, []);
      expect(db.prepare('SELECT mainland_last_auto_round FROM sites').get()).toMatchObject({ mainland_last_auto_round: round });
      round = next;
    }
    stubApi(control);
    vi.setSystemTime(round);
    await checkMainland(d1, 1, round, verified, []);
    await checkMainland(d1, 1, round + 3600000, verified, []);
    expect(db.prepare('SELECT mainland_last_auto_round, mainland_probe_failures, mainland_access_status FROM sites').get()).toMatchObject({mainland_last_auto_round:round,mainland_probe_failures:0,mainland_access_status:'ACCESSIBLE'});
  } finally { vi.useRealTimers(); db.close(); }
});

it('每轮最多五个队列任务，未出结果的站点先补测', async () => {
  const { db, d1 } = fixture();
  const now = Date.parse("2027-01-02T02:00:00Z");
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

it.each([true, false])("联通缺测后只换联通，两个备用不重复，第二备用可用：%s", async (recovered) => {
  const [telecom, unicom, mobile] = control;
  const pool = [17621, 9929].map(asn => ({ location: { ...unicom.probe, asn }, tags: ["eyeball-network"] }));
  const selected: number[] = [];
  let attempt = 0;
  const fetch = vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith("/probes")) return Response.json([...pool,
      { location: unicom.probe, tags: ["datacenter-network"] },
      { location: { ...unicom.probe, country: "US" }, tags: ["eyeball-network"] }]);
    if (init?.method === "POST") {
      if (++attempt > 1) {
        const { locations } = JSON.parse(String(init.body));
        expect(locations[0]).toMatchObject(telecom.probe);
        expect(locations[2]).toMatchObject(mobile.probe);
        expect(locations[1]).toMatchObject({ country: "CN", tags: ["eyeball-network"], limit: 1 });
        selected.push(locations[1].asn);
      }
      return Response.json({ id: "control-id-" + attempt, probesCount: attempt === 1 ? 2 : 3 });
    }
    const results = [telecom, mobile];
    if (attempt > 1) results.push({ probe: { ...unicom.probe, asn: selected.at(-1)! },
      result: attempt === 3 && recovered ? unicom.result : { ...unicom.result, status: "failed" } });
    return Response.json({ status: "finished", results });
  });
  vi.stubGlobal("fetch", fetch);
  if (recovered) {
    const final = await startMainlandControl();
    expect(final.id).toBe("control-id-3");
    expect(final.nodes).toContain(`CN:${selected[1]}:Shanghai`);
    expect(classifyMainland(final.nodes, control, 200).status).toBeNull();
  } else await expect(startMainlandControl()).rejects.toThrow("大陆对照未通过");
  expect(selected.sort()).toEqual([17621, 9929]);
  expect(fetch).toHaveBeenCalledTimes(7);
});

it("北京时间同日不重复，跨午夜保留间隔，昨天的有效记录无需等满24小时", async () => {
  const { db, d1 } = fixture();
  const midnight = Date.parse("2027-01-02T00:00:00+08:00");
  const hour = 3600000;
  vi.useFakeTimers();
  try {
    stubApi(control);
    const run = async (t: number) => {
      vi.setSystemTime(t);
      db.prepare("UPDATE sites SET health_auto_http_status=200,health_last_auto_round=?").run(t);
      await checkMainland(d1, 1, t, verified, []);
    };
    await run(midnight - hour);
    await run(midnight);
    await run(midnight + 18 * hour);
    db.exec("UPDATE sites SET mainland_last_auto_round=0");
    await run(midnight + 23 * hour);
    expect(db.prepare("SELECT checked_at FROM mainland_history ORDER BY checked_at").all())
      .toEqual([{ checked_at: midnight - hour }, { checked_at: midnight + 18 * hour }]);
  } finally { vi.useRealTimers(); db.close(); }
});

it("优先补昨天缺测的站点，今天已有记录的站点不派发", async () => {
  const { db, d1 } = fixture();
  const round = Date.parse("2027-01-02T10:00:00+08:00");
  const hour = 3600000;
  vi.useFakeTimers();
  vi.setSystemTime(round);
  try {
    for (let id = 2; id <= 4; id++) db.prepare(`INSERT INTO sites
      (id,slug,name_zh,url,short_description,description,category_id)
      VALUES (?, ?, 'Site', ?, 'Short', 'Long', 1)`).run(id, `site-${id}`, `https://example.com/${id}`);
    db.prepare("UPDATE sites SET health_last_auto_round=?,health_auto_http_status=200,mainland_access_status='ACCESSIBLE'").run(round);
    const record = db.prepare("INSERT INTO mainland_history(site_id,checked_at,telecom,unicom,mobile) VALUES(?,?,200,200,200)");
    record.run(1, round - 40 * hour);
    record.run(2, round - 21 * hour);
    record.run(3, round - 2 * hour);
    db.prepare("UPDATE sites SET mainland_last_auto_round=?,mainland_probe_failures=1 WHERE id=4").run(round - hour);
    stubApi(control);
    const pending: number[] = [];
    const env = { DB: d1, PROBES: { sendBatch: async (jobs: { body: { siteId: number } }[]) =>
      pending.push(...jobs.map(job => job.body.siteId)) } } as unknown as WorkerEnv;
    await createWorker(async () => new Response(null)).scheduled({ scheduledTime: round } as ScheduledController, env);
    expect(pending).toEqual([1, 2, 4]);
  } finally { vi.useRealTimers(); db.close(); }
});

it("已有结论的站点按30分、2小时、6小时复测，第四次失败等次日，人工结论不变", async () => {
  const { db, d1 } = fixture();
  const base = Date.parse("2027-01-02T01:00:00+08:00");
  db.exec("UPDATE sites SET mainland_access_manual=1, mainland_access_status='PARTIAL'");
  vi.useFakeTimers();
  try {
    stubApi(control.slice(1));
    const run = async (minutes: number) => {
      const t = base + minutes * 60000;
      vi.setSystemTime(t);
      db.prepare("UPDATE sites SET health_auto_http_status=200,health_last_auto_round=?").run(t);
      await checkMainland(d1, 1, t, verified, []);
      return db.prepare("SELECT mainland_probe_failures FROM sites").get()?.mainland_probe_failures;
    };
    for (const [minute, count] of [[0,1],[25,1],[30,2],[145,2],[150,3],[505,3],[510,4],[1000,4],[1380,1]]) {
      expect(await run(minute)).toBe(count);
    }
    expect(db.prepare("SELECT * FROM mainland_history").all()).toEqual([]);
    stubApi(control);
    expect(await run(1410)).toBe(0);
    expect(db.prepare("SELECT mainland_access_status FROM sites").get()?.mainland_access_status).toBe("PARTIAL");
  } finally { vi.useRealTimers(); db.close(); }
});
