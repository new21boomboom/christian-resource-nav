import type { ExecutionContext, R2Bucket, ScheduledController } from "@cloudflare/workers-types";
import { categoryPagePath } from "@/lib/category-pages";
import { defaultLocale, localePath, locales } from "@/lib/i18n/locales";
import { publicOrigin } from "@/lib/public-origin";
import { listSiteCards } from "@/lib/repositories/catalog";
import { catalogPageSize } from "@/lib/site-list-params";
import type { WorkerEnv } from "@/lib/worker-handler";
import { inRequest } from "./runtime";
import { snapshotHtml, type CatalogTemplate } from "./catalog-snapshot";

export interface CatalogEnv extends WorkerEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  UPLOADS: R2Bucket;
  VERSION: { id: string };
}

// One file per tick. Avoid the probe scheduler's five-minute boundaries.
export const catalogSchedule = "*/2 * * * *";
export const catalogPages = locales.flatMap(locale => [0, 1, 2, 3, 4, 5, 6, 7].map(categoryId => {
  const path = categoryId ? categoryPagePath(categoryId, locale)! : localePath("/", locale);
  const prefix = locale === defaultLocale ? "" : locale.toLowerCase() + "/";
  const template = `/_detail/${prefix}catalog-${categoryId}.json`;
  return { locale, categoryId, path, template, key: `catalog-html/${locale}/${categoryId}.html` };
})).map((page, i) => ({ ...page, minute: Math.floor(i / 4) * 10 + 2 * (i % 4 + 1) }));

export async function publishCatalog(event: ScheduledController, env: CatalogEnv, offlineBuild = false) {
  const page = catalogPages.find(p => p.minute === new Date(event.scheduledTime).getUTCMinutes());
  if (!page || env.AIFAMILY_READ_ONLY === "1" || (!offlineBuild && Date.now() - event.scheduledTime >= 120000)) return;
  const request = new Request(publicOrigin + page.path);
  await inRequest(request, env, async () => {
    const [asset, result] = await Promise.all([
      env.ASSETS.fetch(publicOrigin + page.template),
      listSiteCards({ categorySnapshot: Boolean(page.categoryId), categoryId: page.categoryId || undefined, sort: "curated",
        locale: page.locale === defaultLocale ? undefined : page.locale,
        pageSize: page.categoryId ? 100 : catalogPageSize }),
    ]);
    if (!asset.ok) throw new Error("Missing template for " + page.path);
    const template = await asset.json() as CatalogTemplate;
    const expected = page.categoryId ? template.count : template.initial.snapshot.results.total;
    if (result.total !== expected) throw new Error("Unexpected catalog size for " + page.path);
    const sites = result.items;
    if (page.categoryId) {
      for (let number = 2; number <= result.totalPages; number++) {
        const extra = await listSiteCards({ categorySnapshot: Boolean(page.categoryId), categoryId: page.categoryId, sort: "curated", page: number,
          locale: page.locale === defaultLocale ? undefined : page.locale, pageSize: 100 });
        sites.push(...extra.items);
      }
    }
    const html = snapshotHtml(template, sites);
    await env.UPLOADS.put(page.key, html, {
      httpMetadata: { contentType: "text/html; charset=utf-8" },
      customMetadata: { version: env.VERSION.id, created: new Date(event.scheduledTime).toISOString() },
    });
    console.log(JSON.stringify({ event: "catalog_published", path: page.path, cards: sites.length }));
    return new Response(null);
  });
}

export async function serveCatalog(request: Request, env: CatalogEnv, ctx: ExecutionContext, page: typeof catalogPages[number]) {
  const now = Date.now();
  // Expire after the next scheduled write, even if the visitor arrives late in the hour.
  const offset = (page.minute + 1) * 60000;
  const slot = Math.floor((now - offset) / 3600000);
  const ttl = Math.max(1, Math.ceil(((slot + 1) * 3600000 + offset - now) / 1000));
  const key = new Request(`${publicOrigin}/_detail/cache/${env.VERSION.id}/${slot}/${page.key}`);
  const cache = (caches as CacheStorage & { default: Cache }).default;
  let response: Response | undefined;
  try {
    response = await cache.match(key);
    if (!response) {
      const object = await env.UPLOADS.get(page.key);
      if (object && object.customMetadata?.version === env.VERSION.id) {
        response = new Response(object.body as ReadableStream, { headers: {
          "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600",
          "X-Catalog-Generated": object.customMetadata.created, ETag: object.httpEtag,
        } });
        ctx.waitUntil(cache.put(key, response.clone()).catch(console.warn));
      } else if (object) await object.body.cancel();
    }
  } catch (error) {
    console.warn("Using bundled catalog", page.path, String(error));
  }
  response ??= await env.ASSETS.fetch(publicOrigin + page.path);
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", response.ok ? `public, max-age=${ttl}, must-revalidate` : "no-store");
  headers.delete("Age");
  headers.delete("Date");
  if (request.method === "HEAD") await response.body?.cancel();
  return new Response(request.method === "HEAD" ? null : response.body, { status: response.status, headers });
}
