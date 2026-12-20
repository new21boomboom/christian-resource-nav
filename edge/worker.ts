import { createWorker } from "@/lib/worker-handler";
import type { ExecutionContext, ScheduledController } from "@cloudflare/workers-types";
import { catalogPages, catalogSchedule, publishCatalog, serveCatalog, type CatalogEnv as Env } from "./hourly-catalog";
import { fail } from "@/lib/api";
import { defaultLocale, splitLocalePath } from "@/lib/i18n/locales";
import { visibleMembership } from "@/lib/repositories/catalog";
import { decodePath, dispatchApi } from "./routes";
import { inRequest } from "./runtime";
import { sitemapResponse } from "./sitemap";

async function asset(env: Env, url: URL, path: string) {
  return env.ASSETS.fetch(new URL(path, url).href);
}

async function fetchApp(request: Request, env: Env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const localized = splitLocalePath(path);
  const { method } = request;
  const read = method === "GET" || method === "HEAD";

  if (read && path === "/sitemap.xml") return sitemapResponse(env.DB, method);

  if (localized.path.startsWith("/sites/") && read) {
    const match = /^\/sites\/([^/]+)\/?$/.exec(localized.path);
    const slug = match && decodePath(match[1]);
    const site = slug && (await env.DB.prepare(`SELECT s.id FROM sites s JOIN categories c ON c.id = s.category_id
      WHERE s.slug = ? AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`).bind(slug).all<{ id: number }>()).results[0];
    if (!slug || !site) return new Response(method === "HEAD" ? null : ({ "zh-Hans": "没有找到这个资源", "zh-Hant": "找不到這項資源", en: "Resource not found" })[localized.locale], { status: 404, headers: { "Cache-Control": "no-store", "Content-Language": localized.locale, "Content-Type": "text/plain; charset=utf-8" } });
    const prefix = localized.locale === defaultLocale ? "" : `${localized.locale.toLowerCase()}/`;
    const rendered = await asset(env, url, `/_detail/${prefix}site-${encodeURIComponent(slug)}`);
    const response = rendered.ok ? rendered : await asset(env, url, `/_detail/${prefix}fallback`);
    if (method === "HEAD") await response.body?.cancel();
    const headers = new Headers(response.headers);
    // Keep the public-resource check on every network request; only browsers cache the HTML.
    headers.set("Cache-Control", rendered.ok ? "private, max-age=14400, must-revalidate" : "no-store");
    headers.set("Cloudflare-CDN-Cache-Control", "no-store");
    headers.set("Content-Language", localized.locale);
    return new Response(method === "HEAD" ? null : response.body, { status: response.status, headers });
  }
  if (path.startsWith("/api/")) return inRequest(request, env, () => dispatchApi(request, path.replace(/\/$/, "")));
  return fail(404, "NOT_FOUND", "\u6ca1\u6709\u627e\u5230\u8fd9\u4e2a\u5730\u5740");
}

const worker = createWorker(fetchApp);
const app = {
  ...worker,
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    if (env.VERSION && (request.method === "GET" || request.method === "HEAD")) {
      const path = new URL(request.url).pathname;
      const page = catalogPages.find(item => item.path === path);
      if (page) return serveCatalog(request, env, ctx, page);
    }
    return worker.fetch(request, env, ctx);
  },
  scheduled(event: ScheduledController, env: Env) {
    if (event.cron === catalogSchedule) return publishCatalog(event, env);
    return worker.scheduled(event, env);
  },
};
export default app;
