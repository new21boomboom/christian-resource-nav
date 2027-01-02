import ipaddr from "ipaddr.js";
import { ApiError } from "./api-error";
import { publicOrigin } from "./public-origin";
import { parseProbeUrl, probeTimeoutMs, redirects, requestTimeoutMs, requirePublicAddress, type ProbeResult } from "./probe-policy";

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

export async function probeWebsite(value: string, blockedHosts: string[]): Promise<ProbeResult> {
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
