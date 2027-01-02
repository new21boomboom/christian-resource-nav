import { renderToString } from "react-dom/server";
import { publicOrigin } from "@/lib/public-origin";
import { defaultLocale, localePath, locales } from "@/lib/i18n/locales";
import { brandName, catalogDescription, catalogTitle, publicText } from "@/lib/i18n/messages";
import { faithStatements } from "@/lib/i18n/faith-statement";
import { resourceName, resourcePageTitle } from "@/lib/i18n/resource-name";
import { categoryPagePath, categoryPageTitle } from "@/lib/category-pages";
import { categoryItems } from "./catalog-snapshot";
import { PageView } from "./page";
import { SiteCard } from "@/components/site-card";
import { LocaleProvider } from "@/lib/i18n/context";
import type { SiteCardData } from "@/lib/types";
import type { Locale } from "@/lib/i18n/locales";
import type { InitialPage } from "./types";

export function renderCard(site: SiteCardData, locale: Locale) {
  return renderToString(<LocaleProvider value={locale}><SiteCard site={site} /></LocaleProvider>);
}

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value: string) => value.replace(/[&<>"]/g, (character) => entities[character]);

export function renderPage(initial: InitialPage, script: string, styles: string[], catalog: { preload: string[]; home: string; category: string; script: string }) {
  const { locale, page, snapshot } = initial;
  const name = brandName(snapshot.settings.siteName, locale);
  const t = publicText(locale);
  const title = page.kind === "topic" ? `${page.guide.title}｜${name}` : page.kind === "detail" ? resourcePageTitle(page.site, name)
    : page.kind === "category" ? `${categoryPageTitle(page.category.id, locale) ?? t(page.category.name)}｜${name}`
    : page.kind === "faith-statement" ? `${t("信仰声明")} · ${name}`
    : page.kind === "submit" ? `${t("投稿")} · ${name}`
    : page.kind === "about" ? `${t("关于本站")} · ${name}`
    : page.kind === "admin" || page.kind === "login" ? `管理后台 · ${name}`
    : page.kind === "home" ? `${name}｜${t(catalogTitle)}` : name;
  const description = page.kind === "topic" ? page.guide.intro : page.kind === "detail" ? page.site.shortDescription
    : page.kind === "category" ? t(page.category.description)
    : page.kind === "faith-statement" ? faithStatements[locale].introduction : t(catalogDescription);
  const path = page.kind === "topic" ? page.guide.path : page.kind === "home" ? "/" : page.kind === "about" ? "/about" : page.kind === "submit" ? "/submit" : page.kind === "faith-statement" ? "/faith-statement" : page.kind === "detail" ? `/sites/${page.site.slug}` : page.kind === "category" ? categoryPagePath(page.category.id) : null;
  const alternates = path ? [
    `<link rel="canonical" href="${publicOrigin}${escape(localePath(path, locale))}">`,
    ...locales.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${publicOrigin}${escape(localePath(path, lang))}">`),
    `<link rel="alternate" hreflang="x-default" href="${publicOrigin}${escape(path)}">`,
  ].join("") : '<meta name="robots" content="noindex">';
  const data = JSON.stringify(initial).replaceAll("<", "\\u003c");
  const siteNameMarkup = page.kind === "home" && locale === defaultLocale
    ? `<script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name,
      description,
      inLanguage: locales,
      ...(name === "恩典导航" ? { alternateName: ["GraceMap", "恩典導航"] } : {}),
      url: `${publicOrigin}/`,
    }).replaceAll("<", "\\u003c")}</script>` : "";
  const urlFor = (path: string) => publicOrigin + localePath(path, locale);
  const structured = path && (page.kind === "topic" || page.kind === "category" || page.kind === "detail") ? {
    "@context": "https://schema.org",
    "@type": page.kind === "topic" ? (page.guide.directory ? "CollectionPage" : "Article") : page.kind === "category" ? "CollectionPage" : "WebPage",
    name: title, description, inLanguage: locale, url: urlFor(path),
    breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name, item: urlFor("/") },
      { "@type": "ListItem", position: 2, name: page.kind === "topic" ? page.guide.title : page.kind === "detail" ? resourceName(page.site) : t(page.category.name), item: urlFor(path) },
    ] },
    headline: page.kind === "topic" && !page.guide.directory ? page.guide.title : undefined,
    mainEntity: page.kind === "topic" ? undefined : page.kind === "category" ? {
      "@type": "ItemList",
      itemListElement: categoryItems(page.sites, locale),
    } : { "@type": "WebSite", name: resourceName(page.site), url: page.site.url },
  } : null;
  const pageMarkup = structured ? '<script type="application/ld+json">' + JSON.stringify(structured).replaceAll("<", "\\u003c") + '</script>' : "";
  const social = path ? [
    `<meta property="og:site_name" content="${escape(name)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${publicOrigin}${escape(localePath(path, locale))}">`,
  ].join("") : "";
  const staticStyles = page.kind === "category" || page.kind === "home"
    ? `<style>${catalog[page.kind]}</style>`
    : styles.map((url) => `<link rel="stylesheet" href="/${escape(url)}">`).join("");
  const preload = page.kind === "category" ? "" : catalog.preload
    .map(file => `<link rel="modulepreload" href="/${escape(file)}">`).join("");
  const analytics = initial.analytics && path ? `<script defer data-page="${page.kind}" src="/analytics-v1.js"></script>` : "";
  // Capture before either the React or the lightweight category handler navigates.
  // Visiting a shared URL must never overwrite a manual preference.
  const preference = path ? String.raw`<script>
document.addEventListener("change",function(e){
  var el=e.target;
  if(!el.matches(".language-switcher select")||!["zh-Hans","zh-Hant","en"].includes(el.value))return;
  var pair="gm_locale="+el.value;
  try{document.cookie=pair+"; Path=/; Max-Age=31536000; SameSite=Lax; Secure";
    if(document.cookie.split("; ").includes(pair))return;
  }catch(_){}
  if(el.value==="zh-Hans"&&/^\/(en|zh-hant)\/?$/.test(location.pathname)){
    e.stopImmediatePropagation();
    var url=new URL(location.href);
    url.pathname="/";url.searchParams.set("lang","zh-Hans");location.assign(url);
  }
},true);
</script>` : "";
  const client = page.kind === "category"
    ? `<script type="module">${catalog.script}</script>`
    : `<script type="application/json" id="page-data">${data}</script><script type="module" src="/${escape(script)}"></script>`;
  return `<!doctype html><html lang="${locale}" data-scroll-behavior="smooth"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="icon" href="/favicon.png" type="image/png" sizes="64x64"><link rel="apple-touch-icon" href="/brand/gracemap-folded-map-apple-touch-icon.png" sizes="180x180">${alternates}${social}${siteNameMarkup}${pageMarkup}${staticStyles}${preload}</head><body><div id="app">${renderToString(<PageView {...initial} />)}</div>${preference}${analytics}${client}</body></html>`;
}
