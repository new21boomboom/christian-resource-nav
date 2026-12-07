import { defaultLocale, localePath, locales } from "@/lib/i18n/locales";
import { publicOrigin } from "@/lib/public-origin";
import type { CatalogD1 } from "@/lib/data";
import { visibleMembership } from "@/lib/repositories/catalog";

function pageEntries(path: string) {
  const variants = locales.map((locale) => ({ locale, url: `${publicOrigin}${localePath(path, locale)}` }));
  const alternates = variants.map(({ locale, url }) =>
    `<xhtml:link rel="alternate" hreflang="${locale}" href="${url}"/>`);
  alternates.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${publicOrigin}${localePath(path, defaultLocale)}"/>`);
  const links = alternates.join("");
  return variants.map(({ url }) => `<url><loc>${url}</loc>${links}</url>`).join("\n");
}

export async function sitemapResponse(db: CatalogD1, method: string) {
  const headers = { "Content-Type": "application/xml; charset=utf-8" };
  if (method === "HEAD") return new Response(null, { headers });

  const { results } = await db.prepare(`SELECT s.slug FROM sites s JOIN categories c ON c.id = s.category_id
    WHERE s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership} ORDER BY s.slug`).all<{ slug: string }>();
  // Encoded slugs and the fixed page paths contain no XML delimiter characters.
  const paths = ["/", "/about", ...results.map(({ slug }) => `/sites/${encodeURIComponent(slug)}`)];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...paths.map(pageEntries),
    "</urlset>\n",
  ].join("\n");
  return new Response(body, { headers });
}
