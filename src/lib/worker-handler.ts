import type { ExecutionContext, MessageBatch, Queue, ScheduledController } from "@cloudflare/workers-types";
import ipaddr from "ipaddr.js";
import { ApiError } from "./api-error";
import { checkFromCloudflare } from "./cloudflare-probe";
import type { CatalogD1 } from "./data";
import { checkIntervalMs } from "./health-schedule";
import { autoScope } from "./probe-policy";

interface ProbeJob { siteId: number; round: number }
export interface WorkerEnv {
  DB: CatalogD1;
  PROBES: Queue<ProbeJob>;
  AIFAMILY_LOCAL?: string;
  AIFAMILY_READ_ONLY?: string;
  PROBE_BLOCKED_HOSTS?: string;
}

const cacheable = new Set(["/api/v1/settings", "/api/v1/categories", "/api/v1/tag-groups", "/api/v1/sites"]);
const forwardingHeaders = ["x-aifamily-visitor-ip", "cf-connecting-ip", "cf-connecting-ipv6", "x-real-ip", "forwarded",
  "x-forwarded-for", "x-forwarded-host", "x-forwarded-port", "x-forwarded-proto"];

function sanitizedRequest(request: Request, url: URL, local: boolean) {
  const raw = local ? "127.0.0.1" : request.headers.get("cf-connecting-ip");
  const headers = new Headers(request.headers);
  for (const name of forwardingHeaders) headers.delete(name);
  if (raw && ipaddr.isValid(raw)) headers.set("x-aifamily-visitor-ip", ipaddr.process(raw).toString().split("%")[0]);
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.slice(0, -1));
  return new Request(request, { headers });
}

function withCacheHeaders(response: Response, browser: string, edge: string) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", browser);
  headers.set("Cloudflare-CDN-Cache-Control", edge);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export function createWorker<Env extends WorkerEnv>(fetchApp: (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response>) {
  async function handleRequest(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const local = env.AIFAMILY_LOCAL === "1";
    const write = !["GET", "HEAD", "OPTIONS"].includes(request.method);
    const auth = /^\/api\/admin\/auth\/(?:login|logout)$/.test(url.pathname);
    const challenge = /^\/api\/v1\/sites\/[^/]+\/comments\/challenge\/?$/.test(url.pathname);
    if (env.AIFAMILY_READ_ONLY === "1" && ((write && !auth) || challenge)) {
      return withCacheHeaders(Response.json({ ok: false, error: {
        code: "MAINTENANCE", message: "网站正在迁移，暂时无法提交更改，请稍后再试。",
      } }, { status: 503 }), "private, no-store", "no-store");
    }
    const rsc = request.headers.has("rsc") || url.searchParams.has("_rsc");
    const canCache = request.method === "GET" && cacheable.has(url.pathname) && !rsc &&
      !url.searchParams.has("fresh") && !url.searchParams.get("q")?.trim() && url.searchParams.get("sort") !== "checked";
    const browserCache = "public, max-age=0, must-revalidate";
    const cache = (caches as CacheStorage & { default: Cache }).default;
    const key = canCache && !local ? new Request(url.href) : null;
    if (key) {
      const hit = await cache.match(key);
      if (hit) return withCacheHeaders(hit, browserCache, "no-store");
    }
    const response = await fetchApp(sanitizedRequest(request, url, local), env, ctx);
    const seconds = Number(response.headers.get("Cloudflare-CDN-Cache-Control")?.match(/max-age=(\d+)/)?.[1] ?? 0);
    if (canCache && response.ok && seconds && response.headers.get("Content-Type")?.startsWith("application/json")) {
      if (key) {
        const ttl = `public, max-age=${Math.min(seconds, 300)}`;
        ctx.waitUntil(cache.put(key, withCacheHeaders(response.clone(), ttl, ttl)).catch(console.error));
      }
      return withCacheHeaders(response, browserCache, "no-store");
    }
    if (!rsc && response.ok && /^\/api\/uploads\/[\w.-]+$/.test(url.pathname)) return response;
    return withCacheHeaders(response, "private, no-store", "no-store");
  }

  return {
    fetch: handleRequest,
    async scheduled(event: ScheduledController, env: Env) {
      if (env.AIFAMILY_READ_ONLY === "1") return;
      const round = Math.floor(event.scheduledTime / checkIntervalMs) * checkIntervalMs;
      const result = await env.DB.prepare(`SELECT id FROM sites WHERE deleted_at IS NULL AND ${autoScope} ORDER BY id`).all<{ id: number }>();
      for (let offset = 0; offset < result.results.length; offset += 100) {
        await env.PROBES.sendBatch(result.results.slice(offset, offset + 100).map(({ id }) => ({ body: { siteId: id, round } })));
      }
      console.log(JSON.stringify({ event: "probe_round_queued", round, targets: result.results.length }));
    },
    async queue(batch: MessageBatch<ProbeJob>, env: Env) {
      if (env.AIFAMILY_READ_ONLY === "1") return;
      const blocked = ["aifamily.sbs", ...(env.PROBE_BLOCKED_HOSTS ?? "").split(",").filter(Boolean)];
      for (const message of batch.messages) {
        const { siteId, round } = message.body;
        if (!Number.isSafeInteger(siteId) || siteId < 1 || !Number.isSafeInteger(round) || round % checkIntervalMs !== 0) {
          message.ack();
          continue;
        }
        try {
          await checkFromCloudflare(env.DB, siteId, blocked, round);
          message.ack();
        } catch (error) {
          if (error instanceof ApiError && error.code === "SITE_CHANGED") {
            message.ack();
          } else if (error instanceof ApiError && error.status === 400) {
            console.warn(JSON.stringify({ event: "probe_blocked", siteId, round, code: error.code }));
            message.ack();
          } else {
            console.error(JSON.stringify({ event: "probe_error", siteId, round, error: String(error) }));
            message.retry({ delaySeconds: 90 });
          }
        }
      }
    },
  };
}
