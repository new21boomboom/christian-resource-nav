import { createWorker } from "@/lib/worker-handler";
import type { ExecutionContext, ScheduledController } from "@cloudflare/workers-types";
import { catalogPages, catalogSchedule, publishCatalog, serveCatalog, type CatalogEnv } from "./hourly-catalog";
import { fail } from "@/lib/api";
import { defaultLocale, splitLocalePath, type Locale } from "@/lib/i18n/locales";
import { visibleMembership } from "@/lib/repositories/catalog";
import { decodePath, dispatchApi } from "./routes";
import { inRequest } from "./runtime";
import { sitemapResponse } from "./sitemap";

type Env = CatalogEnv & {
  sitemapDates?: () => Promise<Record<string, string>>;
  topicPaths?: string[];
  renderDetail?: (slug: string, locale: Locale, head: boolean) => Promise<string | null>;
};

async function asset(env: Env, url: URL, path: string) {
  return env.ASSETS.fetch(new URL(path, url).href);
}

async function fetchApp(request: Request, env: Env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const localized = splitLocalePath(path);
  const { method } = request;
  const read = method === "GET" || method === "HEAD";

  if (read && path === "/sitemap.xml") return sitemapResponse(env.DB, method, method === "GET" ? await env.sitemapDates?.() : undefined, env.topicPaths);

  if (localized.path.startsWith("/sites/") && read) {
    const match = /^\/sites\/([^/]+)\/?$/.exec(localized.path);
    const slug = match && decodePath(match[1]);
    const notFound = () => new Response(method === "HEAD" ? null : ({ "zh-Hans": "没有找到这个资源", "zh-Hant": "找不到這項資源", en: "Resource not found" })[localized.locale], { status: 404, headers: { "Cache-Control": "no-store", "Content-Language": localized.locale, "Content-Type": "text/plain; charset=utf-8" } });
    if (!slug) return notFound();
    const render = env.renderDetail;
    if (render) {
      return inRequest(request, env, async () => {
        const headers = { "Content-Language": localized.locale, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" };
        try {
          const html = await render(slug, localized.locale, method === "HEAD");
          return html === null ? notFound() : new Response(method === "HEAD" ? null : html, { headers });
        } catch (error) {
          console.error("Detail rendering failed", error);
          const message = { "zh-Hans": "暂时无法加载，请稍后重试", "zh-Hant": "暫時無法載入，請稍後重試", en: "Please try again later." };
          return new Response(method === "HEAD" ? null : message[localized.locale], { status: 503, headers: { ...headers, "Retry-After": "30" } });
        }
      });
    }
    const site = (await env.DB.prepare(`SELECT s.id FROM sites s JOIN categories c ON c.id = s.category_id
      WHERE s.slug = ? AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`).bind(slug).all<{ id: number }>()).results[0];
    if (!site) return notFound();
    const prefix = localized.locale === defaultLocale ? "" : `${localized.locale.toLowerCase()}/`;
    const rendered = await asset(env, url, `/_detail/${prefix}site-${encodeURIComponent(slug)}`);
    const response = rendered.ok ? rendered : await asset(env, url, `/_detail/${prefix}fallback`);
    if (method === "HEAD") await response.body?.cancel();
    const headers = new Headers(response.headers);
    // Workers use static detail snapshots and refresh their content on mount.
    headers.set("Cache-Control", rendered.ok ? "private, no-store" : "no-store");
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
