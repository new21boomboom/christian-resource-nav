import { defaultLocale, localePath, locales } from "@/lib/i18n/locales";
import { categoryPagePath } from "@/lib/category-pages";
import { publicOrigin } from "@/lib/public-origin";
import type { CatalogD1 } from "@/lib/data";
import { visibleMembership } from "@/lib/repositories/catalog";

function pageEntries(path: string, date?: string) {
  const variants = locales.map((locale) => ({ locale, url: `${publicOrigin}${localePath(path, locale)}` }));
  const alternates = variants.map(({ locale, url }) =>
    `<xhtml:link rel="alternate" hreflang="${locale}" href="${url}"/>`);
  alternates.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${publicOrigin}${localePath(path, defaultLocale)}"/>`);
  const links = alternates.join("");
  const modified = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `<lastmod>${date}</lastmod>` : "";
  return variants.map(({ url }) => `<url><loc>${url}</loc>${modified}${links}</url>`).join("\n");
}

export async function sitemapResponse(db: CatalogD1, method: string, dates?: Record<string, string>, topics: string[] = []) {
  const headers = { "Content-Type": "application/xml; charset=utf-8" };
  if (method === "HEAD") return new Response(null, { headers });

  const [{ results: sites }, { results: categories }] = await Promise.all([
    db.prepare(`SELECT s.slug FROM sites s JOIN categories c ON c.id = s.category_id
      WHERE s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership} ORDER BY s.slug`).all<{ slug: string }>(),
    db.prepare("SELECT id FROM categories WHERE enabled = 1 ORDER BY position, id").all<{ id: number }>(),
  ]);
  const categoryPaths = categories.flatMap(({ id }) => {
    const path = categoryPagePath(id);
    return path ? [path] : [];
  });
  // Encoded slugs and the fixed page paths contain no XML delimiter characters.
  const paths = ["/", "/about", "/faith-statement", ...categoryPaths, ...topics, ...sites.map(({ slug }) => `/sites/${encodeURIComponent(slug)}`)];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...paths.map(path => pageEntries(path, dates?.[path])),
    "</urlset>\n",
  ].join("\n");
  return new Response(body, { headers });
}
