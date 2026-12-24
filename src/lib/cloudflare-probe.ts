import { randomUUID } from "node:crypto";
import ipaddr from "ipaddr.js";
import { ApiError } from "./api-error";
import type { CatalogD1 } from "./data";
import { publicOrigin } from "./public-origin";
import { checkIntervalMs, onlineDueAt } from "./health-schedule";
import { autoScope, nextHealth, parseProbeUrl, probeTimeoutMs, redirects, requestTimeoutMs, requirePublicAddress, type ProbeResult } from "./probe-policy";
import type { AvailabilityCheck, HealthStatus } from "./types";

interface ProbeSite {
  url: string;
  health_status: HealthStatus;
  health_checked_at: string | null;
  health_last_success_at: string | null;
  health_consecutive_failures: number;
  health_overseas_fallback: number;
}

class TargetNetworkError extends Error {}

export async function resolvePublicHost(hostname: string, signal: AbortSignal) {
  if (ipaddr.isValid(hostname)) {
    requirePublicAddress(hostname);
    return;
  }
  const results = await Promise.all([1, 28].map(async (type) => {
    const query = new URL("https://cloudflare-dns.com/dns-query");
    query.search = new URLSearchParams({ name: hostname, type: String(type) }).toString();
    const response = await fetch(query, { headers: { Accept: "application/dns-json" }, redirect: "manual", signal });
    if (!response.ok) throw new Error("Cloudflare DNS resolver is unavailable");
    const payload = await response.json() as { Status: number; Answer?: Array<{ type: number; data: string }> };
    if (payload.Status !== 0 && payload.Status !== 3) throw new Error(`DNS resolver returned status ${payload.Status}`);
    return (payload.Answer ?? []).filter((answer) => answer.type === 1 || answer.type === 28).map((answer) => answer.data);
  }));
  const addresses = results.flat();
  if (!addresses.length) throw new TargetNetworkError("域名没有可用的解析结果");
  for (const address of addresses) requirePublicAddress(address);
}

export async function probeFromCloudflare(value: string, blockedHosts: string[]): Promise<ProbeResult> {
  const started = Date.now();
  const timeout = AbortSignal.timeout(probeTimeoutMs);
  let latest = { httpStatus: null, finalUrl: null } as Pick<ProbeResult, "httpStatus" | "finalUrl">;
  let current = value;
  let method = "HEAD";
  let fallbackUsed = false;
  try {
    for (let hop = 0; hop <= 5; hop++) {
      const { url, hostname } = parseProbeUrl(current);
      if (blockedHosts.includes(hostname)) throw new ApiError(400, "PRIVATE_ADDRESS", "不能检测本站入口");
      if (url.port) throw new ApiError(400, "UNSUPPORTED_PORT", "Cloudflare 探测只支持 HTTP 和 HTTPS 的默认端口");
      await resolvePublicHost(hostname, AbortSignal.any([timeout, AbortSignal.timeout(requestTimeoutMs)]));
      const signal = AbortSignal.any([timeout, AbortSignal.timeout(requestTimeoutMs)]);
      // The strictly-public fetch flag is the network boundary. DoH checks each
      // redirect's addresses but cannot pin the address selected by fetch.
      const response = await fetch(url, {
        method, redirect: "manual", signal,
        headers: { "User-Agent": `AiFamily/1.0 (+${publicOrigin})`, ...(method === "GET" ? { Range: "bytes=0-2047" } : {}) },
      }).catch((error: unknown) => {
        if (signal.aborted) throw new TargetNetworkError("网络探测超时");
        // Workerd exposes public origin resets as fetch failures; platform errors still retry.
        if (error instanceof Error && /Network connection lost|ECONNRESET|ECONNREFUSED|connection refused/i.test(error.message)) {
          throw new TargetNetworkError("目标连接失败");
        }
        throw error;
      });
      await response.body?.cancel().catch(() => undefined);
      const location = response.headers.get("location");
      const edgeError = response.headers.get("cf-error-type");
      if (edgeError || (response.headers.has("cf-ray") && response.status >= 520 && response.status <= 530)) {
        if ([521, 522, 523, 524, 525, 526].includes(response.status)) {
          throw new TargetNetworkError(`目标连接失败（${response.status}）`);
        }
        throw new Error(`Cloudflare subrequest reported ${edgeError ?? response.status}`);
      }
      latest = { httpStatus: response.status, finalUrl: url.href };
      if (redirects.has(response.status) && location) {
        current = new URL(location, url).href;
        continue;
      }
      if (method === "HEAD" && !fallbackUsed && [403, 405, 501].includes(response.status)) {
        fallbackUsed = true;
        method = "GET";
        continue;
      }
      break;
    }
    return { ...latest, errorMessage: null, durationMs: Date.now() - started };
  } catch (error) {
    if (latest.httpStatus !== null) return { ...latest, errorMessage: null, durationMs: Date.now() - started };
    if (error instanceof TargetNetworkError) {
      return { ...latest, errorMessage: error.message, durationMs: Date.now() - started };
    }
    throw error;
  }
}

export async function checkFromCloudflare(db: CatalogD1, siteId: number, blockedHosts: string[], round?: number, probe = probeFromCloudflare, verify?: (url: string, remembered: boolean) => Promise<number | null>): Promise<AvailabilityCheck | null> {
  const automatic = round !== undefined;
  const trigger = automatic ? "AUTO" : "MANUAL";
  const now = Date.now();
  if (automatic && (round > now || now - round >= checkIntervalMs)) return null;
  const token = randomUUID();
  const scope = `id = ? AND deleted_at IS NULL ${automatic ? `AND ${autoScope} AND ${onlineDueAt} <= ?` : ""}`;
  const scopeValues = automatic ? [siteId, round] : [siteId];
  const siteQuery = `SELECT url, health_status, health_checked_at, health_last_success_at, health_consecutive_failures, health_overseas_fallback FROM sites WHERE ${scope}`;
  const [selected, lease] = await db.batch([
    db.prepare(siteQuery).bind(...scopeValues),
    db.prepare(`INSERT INTO site_check_leases (site_id, token, expires_at)
      SELECT id, ?, ? FROM sites WHERE ${scope}
      ON CONFLICT(site_id) DO UPDATE SET token = excluded.token, expires_at = excluded.expires_at
      WHERE site_check_leases.expires_at <= ?`).bind(token, now + probeTimeoutMs + (verify ? 75_000 : 15_000), ...scopeValues, now),
  ]);
  const site = selected.results[0] as unknown as ProbeSite | undefined;
  if (!site) {
    if (automatic) return null;
    throw new ApiError(404, "SITE_NOT_FOUND", "没有找到可探测的网站");
  }
  if (!lease.meta.changes) throw new ApiError(409, "CHECK_IN_PROGRESS", "这个网站正在探测，请稍后再试");
  try {
    let result = await probe(site.url, blockedHosts);
    let uncertain = false;
    const remembered = site.health_overseas_fallback === 1;
    const localSuccess = result.httpStatus !== null;
    if (automatic && verify && !localSuccess && (remembered || site.health_consecutive_failures >= 2)) {
      const status = await verify(site.url, remembered);
      uncertain = status === null;
      if (status) result = { ...result, httpStatus: status, errorMessage: null, durationMs: Date.now() - now };
      console.log(JSON.stringify({ event: "overseas_verification", siteId, status, remembered }));
    }
    const checkedAt = new Date().toISOString();
    if (automatic && Date.now() - round >= checkIntervalMs) return null;
    const success = result.httpStatus !== null;
    const health = nextHealth({
      healthStatus: site.health_status, healthCheckedAt: site.health_checked_at,
      healthLastSuccessAt: site.health_last_success_at, healthConsecutiveFailures: site.health_consecutive_failures,
    }, trigger, success, checkedAt);
    if (uncertain) health.healthStatus = site.health_status;
    const leaseGuard = `${scope} AND url = ?
      AND EXISTS (SELECT 1 FROM site_check_leases WHERE site_id = ? AND token = ? AND expires_at > ?)`;
    const guard = [...scopeValues, site.url, siteId, token, Date.now()];
    const [saved] = await db.batch([(automatic || success)
      ? db.prepare(`UPDATE sites SET health_status = ?, health_checked_at = ?, health_last_success_at = ?,
          health_overseas_fallback = ?, health_consecutive_failures = ?, health_last_auto_round = COALESCE(?, health_last_auto_round),
          mainland_last_auto_round = CASE WHEN ? AND mainland_access_status='UNTESTED' AND mainland_access_manual=0
            THEN 0 ELSE mainland_last_auto_round END,
          health_auto_http_status = COALESCE(?, health_auto_http_status)
          WHERE ${leaseGuard}`).bind(health.healthStatus, health.healthCheckedAt, health.healthLastSuccessAt,
          Number(!localSuccess && (success || remembered)), health.healthConsecutiveFailures, round ?? null, Number(automatic && success && site.health_consecutive_failures >= 2), automatic ? result.httpStatus ?? 0 : null, ...guard)
      : db.prepare(`SELECT 1 FROM sites WHERE ${leaseGuard}`).bind(...guard),
    ]);
    if (!saved.meta.changes && !saved.results.length) throw new ApiError(409, "SITE_CHANGED", "检测期间网站已更新，请重新探测");
    return { id: Date.parse(checkedAt), siteId, checkedAt, ...result, success, trigger, ...health };
  } finally {
    await db.batch([db.prepare("DELETE FROM site_check_leases WHERE site_id = ? AND token = ?").bind(siteId, token)]);
  }
}
