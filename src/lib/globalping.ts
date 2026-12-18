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
  result: { status: string; statusCode?: number | null; rawBody?: string | null; rawHeaders?: string | null; rawOutput?: string | null };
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
  const response = await fetch(endpoint + suffix, { ...init, headers, redirect: "manual", signal: AbortSignal.timeout(6_000) });
  if (!response.ok) {
    await response.body?.cancel();
    if (response.status === 429) throw new GlobalpingRateLimit(response.headers);
    throw new GlobalpingError(`Globalping 返回 HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

async function start(target: URL, token?: string, controlId?: string, round = 0) {
  const useAlternate = Math.floor(round / workerDispatchIntervalMs) % 2 === 0;
  const { id, probesCount } = await json<{ id: string; probesCount: number }>("", token, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "GraceMap mainland connectivity" },
    body: JSON.stringify({
      type: "http", target: target.hostname,
      locations: controlId ? [{ magic: controlId, limit: locations.length }] :
        useAlternate ? [...locations.slice(0, 2), { magic: "CN+AS56041+eyeball-network", limit: 1 }] : locations,
      inProgressUpdates: false,
      measurementOptions: { protocol: target.protocol.replace(":", "").toUpperCase(), request: {
        method: "GET", path: target.pathname, headers: { Range: "bytes=0-2047" }, ...(target.search ? { query: target.search.slice(1) } : {}),
      } },
    }),
  });
  if (!measurementId.test(id) || probesCount !== locations.length) throw new GlobalpingError("探针不足，结果待复测");
  return id;
}

export async function startMainlandControl(token?: string, round = Date.now()): Promise<MainlandControl> {
  const id = await start(new URL(`https://${publicHostname}/robots.txt`), token, undefined, round);
  const rows = await finished(id, token);
  const nodes = verifiedControlNodes(rows);
  if (!nodes) {
    const outcomes = rows.map(({ probe, result }) => `${probe.asn} ${probe.city}: ${result.statusCode ?? result.status}`);
    throw new GlobalpingError(`大陆对照未通过（${outcomes.join(", ")}）`);
  }
  return { id, nodes };
}

async function finished(id: string, token?: string) {
  if (!measurementId.test(id)) throw new GlobalpingError("探测编号无效");
  for (const wait of [0, 2_000, 4_000, 8_000, 8_000]) {
    if (wait) await new Promise<void>((done) => setTimeout(done, wait));
    const result = await json<{ status: string; results: ProbeRow[] }>(`/${id}`, token);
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

export function classifyMainland(controlNodes: MainlandControl["nodes"], rows: ProbeRow[], onlineHttpStatus: number) {
  if (!controlNodes || rows.length !== locations.length || new Set(rows.map(nodeKey)).size !== locations.length ||
    !rows.every((row) => controlNodes.includes(nodeKey(row)))) {
    return { status: null, summary: "目标探针未与对照匹配，待复测" };
  }
  const passed = rows.filter(({ result }) => isSuccessfulStatus(result.statusCode ?? null)).length;
  const failed = rows.filter(({ result }) => result.status === "failed" && result.statusCode == null &&
    /timed out|timeout|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|no address/i.test(result.rawOutput ?? "")).length;
  const online = isSuccessfulStatus(onlineHttpStatus);
  const details = rows.map((row) => {
    const { probe, result } = row;
    const outcome = result.statusCode == null ? "未连通" : `HTTP ${result.statusCode}`;
    return `${networks.get(probe.asn)} ${probe.city} ${outcome}`;
  });
  details.push(`本站自动探测（Cloudflare）${online ? `HTTP ${onlineHttpStatus}` : "未连通"}`);
  const summary = details.join(" · ");
  const status = !online || passed + failed !== locations.length ? null : passed === locations.length ? "ACCESSIBLE" :
    failed === locations.length ? "INACCESSIBLE" : "PARTIAL";
  return { status, summary } satisfies { status: MainlandAccessStatus | null; summary: string };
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
    const { url, hostname } = parseProbeUrl(value);
    if (url.port || blocked.includes(hostname) || [...url.searchParams.keys()].some((key) => /auth|token|key|pass|secret|session|signature/i.test(key))) throw new ApiError(400, "UNSUPPORTED_TARGET", "这个地址不适合自动探测");
    await resolvePublicHost(hostname, AbortSignal.timeout(6_000));
    result = classifyMainland(control.nodes, await finished(await start(url, token, control.id), token), onlineHttpStatus);
  } catch (error) {
    if (error instanceof GlobalpingRateLimit) {
      await db.batch([
        deferMainlandProbes(db, error.retryAt),
        db.prepare(`UPDATE sites SET mainland_probe_summary = ?, mainland_probe_checked_at = ?, mainland_last_auto_round = 0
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
    db.prepare(`UPDATE sites SET mainland_probe_summary = ?, mainland_probe_checked_at = ?, mainland_probe_failures = CASE WHEN ? THEN 0 ELSE min(4, mainland_probe_failures + 1) END
      WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
      .bind(result.summary, checkedAt, result.status ? 1 : 0, ...guard),
    ...(result.status ? [db.prepare(`UPDATE sites SET mainland_auto_status = ?, mainland_auto_checked_at = ?
        WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL`)
      .bind(result.status, checkedAt, ...guard),
    db.prepare(`UPDATE sites SET mainland_access_status = ?, availability_status = ?, availability_checked_at = ?
        WHERE id = ? AND url = ? AND mainland_last_auto_round = ? AND deleted_at IS NULL AND mainland_access_manual = 0
          AND mainland_auto_checked_at = ?`)
      .bind(result.status, legacyFromMainland(result.status), checkedAt, ...guard, checkedAt)] : []),
  ]);
}
