import ipaddr from "ipaddr.js";
import { ApiError } from "./api-error";
import type { AvailabilityCheck, CheckTrigger } from "./types";

export const requestTimeoutMs = 8_000;
export const probeTimeoutMs = 30_000;
export const redirects = new Set([301, 302, 303, 307, 308]);

export type ProbeResult = Pick<AvailabilityCheck, "httpStatus" | "finalUrl" | "durationMs" | "errorMessage">;
type Health = Pick<AvailabilityCheck, "healthStatus" | "healthCheckedAt" | "healthLastSuccessAt" | "healthConsecutiveFailures">;

export function isSuccessfulStatus(status: number | null) {
  return status !== null && status >= 100 && status <= 999;
}

export function nextHealth(current: Health, trigger: CheckTrigger, success: boolean, checkedAt: string): Health {
  if (success) return { healthStatus: "UP", healthCheckedAt: checkedAt, healthLastSuccessAt: checkedAt, healthConsecutiveFailures: 0 };
  if (trigger === "MANUAL") return current;
  const failures = current.healthConsecutiveFailures + 1;
  return {
    ...current,
    healthStatus: failures >= 3 ? "DOWN" : current.healthStatus,
    healthCheckedAt: checkedAt,
    healthConsecutiveFailures: failures,
  };
}

export const autoScope = `published = 1 AND (
  category_id IN (SELECT id FROM categories WHERE enabled = 1)
  OR id IN (SELECT e.site_id FROM site_extra_categories e JOIN categories c ON c.id = e.category_id WHERE c.enabled = 1)
)`;

export function parseProbeUrl(value: string) {
  let url: URL;
  try { url = new URL(value); }
  catch { throw new ApiError(400, "INVALID_URL", "网址格式不正确"); }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ApiError(400, "UNSUPPORTED_PROTOCOL", "只允许检测 HTTP 或 HTTPS 地址");
  }
  if (url.username || url.password) throw new ApiError(400, "INVALID_URL", "检测地址不能包含登录凭据");
  const hostname = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local")) {
    throw new ApiError(400, "PRIVATE_ADDRESS", "不能检测本机或局域网地址");
  }
  return { url, hostname };
}

export function requirePublicAddress(address: string) {
  const parsed = ipaddr.process(address);
  if (parsed.range() !== "unicast" || (parsed instanceof ipaddr.IPv6 && !parsed.match(ipaddr.IPv6.parse("2000::"), 3))) {
    throw new ApiError(400, "PRIVATE_ADDRESS", "不能检测本机、局域网或非公网地址");
  }
}
