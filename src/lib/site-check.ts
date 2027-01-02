import { randomUUID } from "node:crypto";
import { probeWebsite } from "@/lib/probe-transport";
import { ApiError } from "./api-error";
import type { CatalogD1 } from "./data";
import { checkIntervalMs, onlineDueAt } from "./health-schedule";
import { autoScope, nextHealth, probeTimeoutMs } from "./probe-policy";
import type { AvailabilityCheck, HealthStatus } from "./types";

interface ProbeSite {
  url: string;
  health_status: HealthStatus;
  health_checked_at: string | null;
  health_last_success_at: string | null;
  health_consecutive_failures: number;
  health_overseas_fallback: number;
}

export async function checkOnlineSite(db: CatalogD1, siteId: number, blockedHosts: string[], round?: number, probe = probeWebsite, verify?: (url: string, remembered: boolean) => Promise<number | null>): Promise<AvailabilityCheck | null> {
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
