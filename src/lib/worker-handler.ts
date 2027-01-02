import type { ExecutionContext, MessageBatch, Queue, ScheduledController } from "@cloudflare/workers-types";
import ipaddr from "ipaddr.js";
import { ApiError } from "./api-error";
import { checkOnlineSite } from "./site-check";
import type { CatalogD1 } from "./data";
import { verifyOverseas, checkMainland, mainlandDue, mainlandWindow, deferMainlandProbes, GlobalpingRateLimit, startMainlandControl, type MainlandControl } from "./globalping";
import { checkIntervalMs, onlineDueAt, workerDispatchIntervalMs } from "./health-schedule";
import { publicHostname } from "./public-origin";
import { autoScope } from "./probe-policy";

type ProbeJob = { siteId: number; round: number; kind: "online" } |
  { siteId: number; round: number; kind: "mainland"; control: MainlandControl };
export interface WorkerEnv {
  DB: CatalogD1;
  visitorHeader?: "x-real-ip";
  responseCache?: Pick<Cache, "match" | "put">;
  PROBES: Queue<ProbeJob>;
  AIFAMILY_LOCAL?: string;
  AIFAMILY_READ_ONLY?: string;
  PROBE_BLOCKED_HOSTS?: string;
  GLOBALPING_TOKEN?: string;
  onlineProbe?: typeof import("@/lib/probe-transport").probeWebsite;
}

const cacheable = new Set(["/api/v1/settings", "/api/v1/categories", "/api/v1/tag-groups", "/api/v1/sites", "/api/v1/mainland-connectivity"]);
const forwardingHeaders = ["x-aifamily-visitor-ip", "cf-connecting-ip", "cf-connecting-ipv6", "x-real-ip", "forwarded",
  "x-forwarded-for", "x-forwarded-host", "x-forwarded-port", "x-forwarded-proto"];

function sanitizedRequest(request: Request, url: URL, local: boolean, visitorHeader = "cf-connecting-ip") {
  const raw = local ? "127.0.0.1" : request.headers.get(visitorHeader);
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
    const challenge = /^\/api\/v1\/(?:sites\/[^/]+\/comments|suggestions)\/challenge\/?$/.test(url.pathname);
    if (env.AIFAMILY_READ_ONLY === "1" && ((write && !auth) || challenge)) {
      return withCacheHeaders(Response.json({ ok: false, error: {
        code: "MAINTENANCE", message: "网站正在迁移，暂时无法提交更改，请稍后再试。",
      } }, { status: 503 }), "private, no-store", "no-store");
    }
    if (url.pathname.startsWith("/api/admin/")) {
      const response = await fetchApp(sanitizedRequest(request, url, local, env.visitorHeader), env, ctx);
      return withCacheHeaders(response, "private, no-store", "no-store");
    }
    const rsc = request.headers.has("rsc") || url.searchParams.has("_rsc");
    const canCache = request.method === "GET" && cacheable.has(url.pathname) && !rsc &&
      !url.searchParams.has("fresh") && !url.searchParams.get("q")?.trim() && url.searchParams.get("sort") !== "checked";
    const browserCache = "public, max-age=0, must-revalidate";
    const cache = env.responseCache ?? (caches as CacheStorage & { default: Cache }).default;
    let key: Request | null = null;
    if (canCache && !local) {
      const cacheUrl = new URL(url);
      if (url.pathname !== "/api/v1/sites") {
        key = new Request(cacheUrl.href);
      } else {
        // D1 is the source of truth across edge locations. Old entries expire on their own.
        try {
          const result = await env.DB.prepare("SELECT revision FROM catalog_cache_revision WHERE id = 1").all<{ revision: number }>();
          const revision = result.results[0]?.revision;
          if (revision !== undefined) {
            cacheUrl.searchParams.sort();
            cacheUrl.searchParams.set("_catalog_rev", `v3-${revision}`);
            key = new Request(cacheUrl.href);
          }
        } catch (error) {
          console.warn("Catalog cache unavailable", String(error));
        }
      }
    }
    if (key) {
      const hit = await cache.match(key);
      if (hit) return withCacheHeaders(hit, browserCache, "no-store");
    }
    const response = await fetchApp(sanitizedRequest(request, url, local, env.visitorHeader), env, ctx);
    const seconds = Number(response.headers.get("Cloudflare-CDN-Cache-Control")?.match(/max-age=(\d+)/)?.[1] ?? 0);
    if (canCache && response.ok && seconds && response.headers.get("Content-Type")?.startsWith("application/json")) {
      if (key) {
        const ttl = `public, max-age=${Math.min(seconds, 300)}`;
        ctx.waitUntil(cache.put(key, withCacheHeaders(response.clone(), ttl, ttl)).catch(console.error));
      }
      return withCacheHeaders(response, browserCache, "no-store");
    }
    if (!rsc && response.ok && /^\/api\/uploads\/[\w.-]+$/.test(url.pathname)) return response;
    if (!rsc && (request.method === "GET" || request.method === "HEAD") && response.ok &&
      /^\/(?:(?:en|zh-hant)\/)?sites\/[^/]+\/?$/.test(url.pathname) &&
      response.headers.get("Content-Type")?.startsWith("text/html") &&
      response.headers.get("Cache-Control")?.startsWith("private, max-age=") &&
      response.headers.get("Cloudflare-CDN-Cache-Control") === "no-store") return response;
    return withCacheHeaders(response, "private, no-store", "no-store");
  }

  return {
    fetch: handleRequest,
    async scheduled(event: ScheduledController, env: Env) {
      if (env.AIFAMILY_READ_ONLY === "1" || Date.now() - event.scheduledTime >= workerDispatchIntervalMs) return;
      const round = Math.floor(event.scheduledTime / workerDispatchIntervalMs) * workerDispatchIntervalMs;
      const [slot] = await env.DB.batch([env.DB.prepare(`UPDATE probe_dispatch_slot SET scheduled_at = ?
        WHERE id = 1 AND scheduled_at < ? RETURNING mainland_retry_at`).bind(round, round)]);
      const retryAt = slot.results[0]?.mainland_retry_at;
      if (typeof retryAt !== "number") return;

      // 288 slots/day x 5 messages x (write + up to 3 reads + delete) = 7200 operations.
      const cutoff = round - checkIntervalMs;
      const online = (await env.DB.prepare(`SELECT id FROM sites WHERE deleted_at IS NULL AND ${autoScope}
        AND ${onlineDueAt} <= ? ORDER BY ${onlineDueAt}, id DESC LIMIT 3`).bind(round).all<{ id: number }>()).results;
      const { today, args } = mainlandWindow(round);
      const mainland = retryAt > Date.now() ? [] : (await env.DB.prepare(`SELECT id FROM sites WHERE deleted_at IS NULL AND ${autoScope}
        AND ${mainlandDue} AND health_last_auto_round > ? AND health_auto_http_status IS NOT NULL
        ORDER BY CASE
          WHEN mainland_access_manual = 0 AND mainland_access_status = 'UNTESTED' AND mainland_probe_failures = 0 THEN 0
          WHEN mainland_last_auto_round >= ? THEN 3
          WHEN NOT EXISTS (SELECT 1 FROM mainland_history WHERE site_id = sites.id AND checked_at >= ?) THEN 1
          ELSE 2 END, mainland_last_auto_round, id DESC LIMIT ?`)
        .bind(...args, cutoff, today, today - checkIntervalMs, Math.min(4, 5 - online.length)).all<{ id: number }>()).results;
      if (online.length) await env.PROBES.sendBatch(online.map(({ id }) => ({ body: { siteId: id, round, kind: "online" } })));
      if (mainland.length) {
        try {
          const control = await startMainlandControl(env.GLOBALPING_TOKEN, round);
          await env.PROBES.sendBatch(mainland.map(({ id }) => ({ body: { siteId: id, round, kind: "mainland", control } })));
          // The shared control already checks gracemap.link from all three mainland carriers.
          await env.DB.batch([env.DB.prepare(`UPDATE probe_dispatch_slot SET self_mainland_checked_at = ?
            WHERE id = 1 AND scheduled_at = ?`).bind(new Date().toISOString(), round)]);
        } catch (error) {
          if (error instanceof GlobalpingRateLimit) await env.DB.batch([deferMainlandProbes(env.DB, error.retryAt)]);
          console.warn(JSON.stringify({ event: "mainland_dispatch_failed", round, error: String(error) }));
          return;
        }
      }
      if (online.length || mainland.length) console.log(JSON.stringify({ event: "probe_round_queued", round, online: online.length, mainland: mainland.length }));
    },
    async queue(batch: MessageBatch<ProbeJob>, env: Env) {
      if (env.AIFAMILY_READ_ONLY === "1") return;
      const blocked = [publicHostname, "aifamily.sbs", ...(env.PROBE_BLOCKED_HOSTS ?? "").split(",").filter(Boolean)];
      for (const message of batch.messages) {
        const { siteId, round, kind } = message.body;
        const age = Date.now() - round;
        if (!Number.isSafeInteger(siteId) || siteId < 1 || !Number.isSafeInteger(round) || round % workerDispatchIntervalMs !== 0 ||
          age < 0 || age >= checkIntervalMs) {
          message.ack();
          continue;
        }
        try {
          if (kind === "mainland") {
            if (age < 2 * workerDispatchIntervalMs && message.body.control) {
              await checkMainland(env.DB, siteId, round, message.body.control, blocked, env.GLOBALPING_TOKEN);
            }
          } else {
            const token = env.GLOBALPING_TOKEN;
            await checkOnlineSite(env.DB, siteId, blocked, round, env.onlineProbe,
              token ? (url, remembered) => verifyOverseas(env.DB, url, blocked, token, remembered) : undefined);
          }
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
