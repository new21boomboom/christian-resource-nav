import { ApiError } from "./api-error";
import { resolvePublicHost } from "./cloudflare-probe";
import type { CatalogD1 } from "./data";
import { checkIntervalMs, workerDispatchIntervalMs } from "./health-schedule";
import { autoScope, isSuccessfulStatus, parseProbeUrl } from "./probe-policy";
import { publicHostname } from "./public-origin";
import { legacyFromMainland } from "./site-status";
import type { MainlandAccessStatus } from "./types";

const endpoint = "https://api.globalping.io/v1/measurements";
const locations = [
  { magic: "CN+AS4134+eyeball-network", limit: 1 },
  { magic: "CN+AS4837+eyeball-network", limit: 1 },
  { magic: "CN+AS9808+eyeball-network", limit: 1 },
];
const networks = new Map([[4134, "电信"], [4837, "联通"], [9808, "移动"], [56041, "移动"]]);
const measurementId = /^[A-Za-z0-9_-]{8,80}$/;

interface ProbeRow {
  probe: { country: string; city: string; asn: number };
  result: { status: string; statusCode?: number | null; timings?: { total?: number | null }; rawBody?: string | null; rawHeaders?: string | null; rawOutput?: string | null };
}

class GlobalpingError extends Error {}

export class GlobalpingRateLimit extends GlobalpingError {
  readonly retryAt: number;

  constructor(headers: Headers) {
    super("Globalping 额度暂满");
    const seconds = Number(headers.get("Retry-After") || headers.get("RateLimit-Reset"));
    const delay = Number.isSafeInteger(seconds) && seconds > 0 && seconds <= 86_400 ? seconds * 1_000 : 15 * 60_000;
    this.retryAt = Date.now() + delay;
  }
}

export function deferMainlandProbes(db: CatalogD1, retryAt: number) {
  return db.prepare("UPDATE probe_dispatch_slot SET mainland_retry_at = max(mainland_retry_at, ?) WHERE id = 1").bind(retryAt);
}

export interface MainlandControl {
  id: string;
  nodes: string[] | null;
}

async function json<T>(suffix: string, token?: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const timeout = AbortSignal.timeout(6_000);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  const response = await fetch(endpoint + suffix, { ...init, headers, redirect: "manual", signal });
  if (!response.ok) {
    await response.body?.cancel();
    if (response.status === 429) throw new GlobalpingRateLimit(response.headers);
    throw new GlobalpingError(`Globalping 返回 HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

const sameNodes = (id: string, limit = 3) => [{ magic: id, limit }];

async function start(target: URL, token: string | undefined, probes: Array<{ magic?: string; country?: string; limit: number }>, signal?: AbortSignal) {
  const { id, probesCount } = await json<{ id: string; probesCount: number }>("", token, {
    method: "POST", signal,
    headers: { "Content-Type": "application/json", "User-Agent": "GraceMap connectivity" },
    body: JSON.stringify({
      type: "http", target: target.hostname,
      locations: probes,
      inProgressUpdates: false,
      measurementOptions: { protocol: target.protocol.replace(":", "").toUpperCase(), request: {
        method: "GET", path: target.pathname, ...(target.search ? { query: target.search.slice(1) } : {}),
        // A partial gzip stream can fail decompression even after a valid HTTP 206.
        headers: { Range: "bytes=0-2047", "Accept-Encoding": "identity" },
      } },
    }),
  });
  if (!measurementId.test(id) || !Number.isInteger(probesCount) || probesCount < 1 || probesCount > 3) throw new GlobalpingError("探针不足，结果待复测");
  return id;
}

export async function startMainlandControl(token?: string, round = Date.now()): Promise<MainlandControl> {
  const alternate = Math.floor(round / workerDispatchIntervalMs) % 2 === 0;
  const probes = alternate ? [...locations.slice(0, 2), { magic: "CN+AS56041+eyeball-network", limit: 1 }] : locations;
  const id = await start(new URL(`https://${publicHostname}/robots.txt`), token, probes);
  const rows = await finished(id, token);
  const nodes = verifiedControlNodes(rows);
  if (!nodes) {
    const outcomes = rows.map(({ probe, result }) => `${probe.asn} ${probe.city}: ${result.statusCode ?? result.status}`);
    throw new GlobalpingError(`大陆对照未通过（${outcomes.join(", ")}）`);
  }
  return { id, nodes };
}

async function finished(id: string, token?: string, signal?: AbortSignal) {
  if (!measurementId.test(id)) throw new GlobalpingError("探测编号无效");
  for (const wait of [0, 2_000, 4_000, 8_000, 8_000]) {
    if (wait) await new Promise<void>((done) => setTimeout(done, wait));
    const result = await json<{ status: string; results: ProbeRow[] }>(`/${id}`, token, { signal });
    if (result.status === "finished") return result.results;
  }
  throw new GlobalpingError("等待探测结果超时");
}

function nodeKey({ probe }: ProbeRow) {
  return `${probe.country}:${probe.asn}:${probe.city}`;
}

function controlHasHttpResponse({ result }: ProbeRow) {
  return result.status === "finished" && result.statusCode != null;
}

export function verifiedControlNodes(control: ProbeRow[]) {
  const valid = control.length === locations.length && control.every(controlHasHttpResponse) &&
    control.every(({ probe }) => probe.country === "CN" && networks.has(probe.asn)) &&
    new Set(control.map(({ probe }) => networks.get(probe.asn))).size === locations.length;
  return valid ? control.map(nodeKey) : null;
}

const networkFailure = ({ result }: ProbeRow) => result.status === "failed" && result.statusCode == null &&
    /timed out|timeout|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|no address/i.test(result.rawOutput ?? "");

export function classifyMainland(controlNodes: MainlandControl["nodes"], rows: ProbeRow[], onlineHttpStatus: number) {
  if (!controlNodes || rows.length !== locations.length || new Set(rows.map(nodeKey)).size !== locations.length ||
    !rows.every((row) => controlNodes.includes(nodeKey(row)))) {
    return { status: null, summary: "目标探针未与对照匹配，待复测" };
  }
  const passed = rows.filter(({ result }) => isSuccessfulStatus(result.statusCode ?? null)).length;
  const failed = rows.filter(networkFailure).length;
  const online = isSuccessfulStatus(onlineHttpStatus);
  const sample = new Map<string, { code: number; ms: number | null }>();
  const durations: number[] = [];
  let httpError: number | null = null;
  const details = rows.map((row) => {
    const { probe, result } = row;
    const outcome = result.statusCode == null ? "未连通" : `HTTP ${result.statusCode}`;
    const total = result.timings?.total;
    const timed = controlHasHttpResponse(row) && typeof total === "number" && Number.isSafeInteger(total) && total >= 0;
    sample.set(networks.get(probe.asn)!, { code: result.statusCode ?? 0, ms: timed ? total : null });
    if (timed) durations.push(total);
    if (result.statusCode != null && result.statusCode >= 400 && result.statusCode <= 599) httpError ??= result.statusCode;
    return `${networks.get(probe.asn)} ${probe.city} ${outcome}${timed ? ` · ${total} ms` : ""}`;
  });
  details.push(`本站自动探测${online ? `HTTP ${onlineHttpStatus}` : "未连通"}`);
  const summary = details.join(" · ");
  const status: MainlandAccessStatus | null = !online || passed + failed !== locations.length ? null : passed === locations.length ? "ACCESSIBLE" :
    failed === locations.length ? "INACCESSIBLE" : "PARTIAL";
  const averageMs = durations.length === locations.length
    ? Math.round(durations.reduce((sum, ms) => sum + ms, 0) / locations.length) : null;
  const carriers = ["电信", "联通", "移动"].map(name => sample.get(name)!);
  return { status, summary, averageMs, httpError, carriers };
}

type Attempt = ReturnType<typeof classifyMainland>;

// Use the same eligibility rule when scheduling and claiming a queued job.
// Bind the round once. Legacy failed controls have no failure counter yet.
export const mainlandDue = `mainland_last_auto_round <= ? - CASE
  WHEN mainland_access_manual = 0 AND mainland_access_status = 'UNTESTED' THEN
    CASE WHEN mainland_probe_failures = 1 OR (mainland_probe_failures = 0 AND mainland_probe_summary = '对照探针异常，待复测') THEN ${15 * 60_000}
         WHEN mainland_probe_failures = 2 THEN ${60 * 60_000}
         WHEN mainland_probe_failures = 3 THEN ${6 * 60 * 60_000}
         ELSE ${checkIntervalMs} END
  ELSE ${checkIntervalMs} END`;

async function publicTarget(value: string, blocked: string[]) {
  const { url, hostname } = parseProbeUrl(value);
  if (url.port || blocked.includes(hostname) || [...url.searchParams.keys()].some((key) => /auth|token|key|pass|secret|session|signature/i.test(key))) throw new ApiError(400, "UNSUPPORTED_TARGET", "这个地址不适合自动探测");
  await resolvePublicHost(hostname, AbortSignal.timeout(6_000));
  return url;
}

const overseas = ["US", "JP", "SG"];

// A response proves reachability. Only matched, healthy probes can confirm an outage.
export async function verifyOverseas(db: CatalogD1, value: string, blocked: string[], token: string, remembered = false): Promise<number | null> {
  const [slot] = await db.batch([db.prepare("SELECT mainland_retry_at FROM probe_dispatch_slot WHERE id = 1")]);
  if (Number(slot.results[0]?.mainland_retry_at) > Date.now()) return null;
  try {
    const url = await publicTarget(value, blocked);
    const signal = AbortSignal.timeout(40_000);
    const groups = remembered ? [["SG"], ["JP", "US"]] : [overseas];
    const failures: { id: string; rows: ProbeRow[] }[] = [];
    for (const countries of groups) {
      try {
        const id = await start(url, token, countries.map(country => ({ country, limit: 1 })), signal);
        const rows = await finished(id, token, signal);
        const response = rows.find(row => countries.includes(row.probe.country) && controlHasHttpResponse(row)
          && isSuccessfulStatus(row.result.statusCode ?? null));
        if (response) return response.result.statusCode ?? null;
        if (rows.length === countries.length && countries.every(country => rows.some(row => row.probe.country === country))
          && rows.every(networkFailure)) failures.push({ id, rows });
      } catch (error) {
        if (error instanceof GlobalpingRateLimit || signal.aborted || countries.length !== 1) throw error;
        // A missing Singapore probe must not prevent Japan and the US from checking.
      }
    }
    if (failures.length !== groups.length) return null;
    for (const { id, rows } of failures) {
      const controlId = await start(new URL(`https://${publicHostname}/robots.txt`), token, sameNodes(id, rows.length), signal);
      const control = await finished(controlId, token, signal);
      if (control.length !== rows.length || !rows.every(row =>
        control.some(other => nodeKey(other) === nodeKey(row) && controlHasHttpResponse(other)))) return null;
    }
    return 0;
  } catch (error) {
    if (error instanceof GlobalpingRateLimit) await db.batch([deferMainlandProbes(db, error.retryAt)]);
    console.warn("Overseas verification unavailable", error instanceof GlobalpingError ? error.message : "Probe error");
    return null;
  }
}

export async function checkMainland(db: CatalogD1, siteId: number, round: number, control: MainlandControl, blocked: string[], token?: string) {
  // A failed shared control is not a site attempt. Ignore any such queued jobs.
  if (control.nodes?.length !== locations.length) return;
  const [claim] = await db.batch([db.prepare(`UPDATE sites SET mainland_last_auto_round = ?
    WHERE id = ? AND deleted_at IS NULL AND ${autoScope} AND ${mainlandDue}
      AND health_last_auto_round > ? AND health_auto_http_status IS NOT NULL
      AND (SELECT mainland_retry_at FROM probe_dispatch_slot WHERE id = 1) <= ?
    RETURNING url, health_auto_http_status`).bind(round, siteId, round, round - checkIntervalMs, Date.now())]);
  const value = claim.results[0]?.url;
  const onlineHttpStatus = claim.results[0]?.health_auto_http_status;
  if (typeof value !== "string" || typeof onlineHttpStatus !== "number") return;

  let result: Attempt;
  try {
    const url = await publicTarget(value, blocked);
    result = classifyMainland(control.nodes, await finished(await start(url, token, sameNodes(control.id)), token), onlineHttpStatus);
  } catch (error) {
    if (error instanceof GlobalpingRateLimit) {
      await db.batch([
        deferMainlandProbes(db, error.retryAt),
        db.prepare(`UPDATE sites SET mainland_probe_summary = ?, mainland_probe_checked_at = ?, mainland_avg_ms = NULL, mainland_http_error = NULL, mainland_last_auto_round = 0
          WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
          .bind(error.message, new Date().toISOString(), siteId, value, round),
      ]);
      return;
    }
    result = { status: null, summary: error instanceof GlobalpingError || error instanceof ApiError ? error.message : "探测请求失败，待复测" };
  }

  const checkedAt = new Date().toISOString();
  const guard = [siteId, value, round];
  await db.batch([
    db.prepare(`UPDATE sites SET mainland_probe_summary = ?, mainland_probe_checked_at = ?,
      mainland_avg_ms = ?, mainland_http_error = ?, mainland_probe_failures = CASE WHEN ? THEN 0 ELSE min(4, mainland_probe_failures + 1) END
      WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
      .bind(result.summary, checkedAt, result.averageMs ?? null, result.httpError ?? null, result.status ? 1 : 0, ...guard),
    ...(result.status && result.carriers ? [db.prepare(`INSERT INTO mainland_history
      (site_id, checked_at, telecom, unicom, mobile, telecom_ms, unicom_ms, mobile_ms)
      SELECT id, ?, ?, ?, ?, ?, ?, ? FROM sites
      WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
      .bind(Date.parse(checkedAt), ...result.carriers.map(c => c.code), ...result.carriers.map(c => c.ms), ...guard),
    db.prepare(`UPDATE sites SET mainland_auto_status = ?, mainland_auto_checked_at = ?
        WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
      .bind(result.status, checkedAt, ...guard),
    db.prepare(`UPDATE sites SET mainland_access_status = ?, availability_status = ?, availability_checked_at = ?
        WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL AND mainland_access_manual = 0
          AND mainland_auto_checked_at = ?`)
      .bind(result.status, legacyFromMainland(result.status), checkedAt, ...guard, checkedAt)] : []),
  ]);
}
