import { randomUUID } from "node:crypto";
import { lookup } from "node:dns/promises";
import { request as requestHttp } from "node:http";
import { request as requestHttps } from "node:https";
import { isIP } from "node:net";
import { ApiError } from "./api-error";
import { getDb, transaction } from "@/lib/db";
import type { AvailabilityCheck, CheckTrigger, HealthStatus } from "./types";
import { autoScope, isSuccessfulStatus, nextHealth, parseProbeUrl, probeTimeoutMs, redirects, requestTimeoutMs, requirePublicAddress, type ProbeResult } from "./probe-policy";
export { isSuccessfulStatus, nextHealth, type ProbeResult } from "./probe-policy";

function withAbort<T>(operation: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    operation.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

export async function resolvePublicHost(hostname: string, signal: AbortSignal) {
  const family = isIP(hostname);
  const addresses = family ? [{ address: hostname, family }] : await withAbort(lookup(hostname, { all: true }), signal);
  if (!addresses.length) throw new ApiError(400, "DNS_FAILED", "域名没有可用的解析结果");
  for (const { address } of addresses) requirePublicAddress(address);
  return addresses.find((entry) => entry.family === 4) ?? addresses[0];
}

async function resolveExternalUrl(value: string, signal: AbortSignal) {
  const { url, hostname } = parseProbeUrl(value);
  return { url, target: await resolvePublicHost(hostname, signal) };
}

export async function assertSafeExternalUrl(value: string) {
  return (await resolveExternalUrl(value, AbortSignal.timeout(requestTimeoutMs))).url;
}

async function requestWithSafeRedirects(
  initial: string,
  method: "HEAD" | "GET",
  probeSignal: AbortSignal,
  blockedHosts: string[],
  recordResponse: (status: number, url: string) => void,
) {
  let current = initial;
  for (let hops = 0; hops <= 5; hops++) {
    const signal = AbortSignal.any([probeSignal, AbortSignal.timeout(requestTimeoutMs)]);
    const { url, target } = await resolveExternalUrl(current, signal);
    if (blockedHosts.includes(url.hostname.toLowerCase().replace(/\.$/, "")) || (blockedHosts.length && url.port)) {
      throw new ApiError(400, "UNSUPPORTED_TARGET", "不能检测本站入口或非标准端口");
    }
    const transport = url.protocol === "https:" ? requestHttps : requestHttp;
    const { status, location } = await new Promise<{ status: number; location?: string }>((resolve, reject) => {
      const request = transport(url, {
        method, signal, agent: false, family: target.family,
        // Use the same DNS answer that passed validation when opening the socket.
        lookup: (_hostname, _options, callback) => callback(null, target.address, target.family),
        headers: { "User-Agent": "ChristianResourceNav/1.0 (+local link checker)", ...(method === "GET" ? { Range: "bytes=0-2047" } : {}) },
      }, (response) => {
        resolve({ status: response.statusCode ?? 0, location: response.headers.location });
        response.destroy();
      });
      request.on("information", ({ statusCode }) => recordResponse(statusCode, url.href));
      request.on("upgrade", (response, socket) => {
        resolve({ status: response.statusCode ?? 101 });
        socket.destroy();
      });
      request.on("error", reject);
      request.end();
    });
    recordResponse(status, url.href);
    if (!redirects.has(status) || !location) return status;
    current = new URL(location, url).href;
  }
  throw new ApiError(400, "TOO_MANY_REDIRECTS", "网站重定向次数过多");
}

export async function probeWebsite(url: string, blockedHosts: string[] = []): Promise<ProbeResult> {
  const startedAt = Date.now();
  const signal = AbortSignal.timeout(probeTimeoutMs);
  const lastResponse: Pick<ProbeResult, "httpStatus" | "finalUrl"> = { httpStatus: null, finalUrl: null };
  const recordResponse = (status: number, url: string) => {
    if (!isSuccessfulStatus(status)) return;
    lastResponse.httpStatus = status;
    lastResponse.finalUrl = url;
  };
  try {
    const status = await requestWithSafeRedirects(url, "HEAD", signal, blockedHosts, recordResponse);
    if ([403, 405, 501].includes(status)) await requestWithSafeRedirects(url, "GET", signal, blockedHosts, recordResponse);
  } catch (error) {
    // A later redirect or fallback may fail after the origin has already responded.
    if (lastResponse.httpStatus !== null) {
      return { ...lastResponse, errorMessage: null, durationMs: Date.now() - startedAt };
    }
    const cause = error as NodeJS.ErrnoException;
    const message = error instanceof ApiError ? error.message
      : signal.aborted || cause?.name === "AbortError" || cause?.name === "TimeoutError" ? "网络探测超时"
      : cause?.code ? `连接失败（${cause.code}）` : "网络探测失败";
    return { ...lastResponse, errorMessage: message, durationMs: Date.now() - startedAt };
  }
  return { ...lastResponse, errorMessage: null, durationMs: Date.now() - startedAt };
}

type CheckableSite = {
  url: string;
  health_status: HealthStatus;
  health_checked_at: string | null;
  health_last_success_at: string | null;
  health_consecutive_failures: number;
};

export function listAutomaticCheckIds() {
  return getDb().prepare(`SELECT id FROM sites WHERE deleted_at IS NULL AND ${autoScope} ORDER BY id`)
    .all().map((row) => Number(row.id));
}

export async function checkSiteAvailability(siteId: number, trigger: CheckTrigger = "MANUAL", probe = probeWebsite): Promise<AvailabilityCheck> {
  const db = getDb();
  const token = randomUUID();
  const readSite = db.prepare(`SELECT * FROM sites WHERE id = ? AND deleted_at IS NULL ${trigger === "AUTO" ? `AND ${autoScope}` : ""}`);
  const site = transaction(() => {
    const row = readSite.get(siteId) as CheckableSite | undefined;
    if (!row) throw new ApiError(404, "SITE_NOT_FOUND", "没有找到可探测的网站");
    const now = Date.now();
    const lease = db.prepare(`INSERT INTO site_check_leases (site_id, token, expires_at) VALUES (?, ?, ?)
      ON CONFLICT(site_id) DO UPDATE SET token = excluded.token, expires_at = excluded.expires_at
      WHERE site_check_leases.expires_at <= ?`).run(siteId, token, now + probeTimeoutMs + 15_000, now);
    if (!lease.changes) throw new ApiError(409, "CHECK_IN_PROGRESS", "这个网站正在探测，请稍后再试");
    return row;
  });
  try {
    const result = await probe(site.url);
    const checkedAt = new Date().toISOString();
    const success = isSuccessfulStatus(result.httpStatus);
    return transaction(() => {
      const current = readSite.get(siteId) as CheckableSite | undefined;
      const lease = db.prepare("SELECT token FROM site_check_leases WHERE site_id = ?").get(siteId);
      if (!current || current.url !== site.url || lease?.token !== token) {
        throw new ApiError(409, "SITE_CHANGED", "检测期间网站已更新，请重新探测");
      }
      const health = nextHealth({
        healthStatus: current.health_status,
        healthCheckedAt: current.health_checked_at,
        healthLastSuccessAt: current.health_last_success_at,
        healthConsecutiveFailures: current.health_consecutive_failures,
      }, trigger, success, checkedAt);
      if (success || trigger === "AUTO") {
        db.prepare(`UPDATE sites SET health_status = ?, health_checked_at = ?, health_last_success_at = ?,
          health_consecutive_failures = ? WHERE id = ?`).run(health.healthStatus, health.healthCheckedAt, health.healthLastSuccessAt, health.healthConsecutiveFailures, siteId);
      }
      return { id: Date.parse(checkedAt), siteId, checkedAt, ...result, success, trigger, ...health };
    });
  } finally {
    db.prepare("DELETE FROM site_check_leases WHERE site_id = ? AND token = ?").run(siteId, token);
  }
}
