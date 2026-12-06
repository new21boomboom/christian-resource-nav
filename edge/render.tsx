import { renderToString } from "react-dom/server";
import { localePath, locales } from "@/lib/i18n/locales";
import { brandName, publicText } from "@/lib/i18n/messages";
import { resourceName } from "@/lib/i18n/resource-name";
import { PageView } from "./page";
import type { InitialPage } from "./types";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value: string) => value.replace(/[&<>"]/g, (character) => entities[character]);

export function renderPage(initial: InitialPage, script: string, styles: string[]) {
  const { locale, page, snapshot } = initial;
  const name = brandName(snapshot.settings.siteName, locale);
  const t = publicText(locale);
  const title = page.kind === "detail" ? `${resourceName(page.site)} · ${name}`
    : page.kind === "about" ? `${t("关于本站")} · ${name}` : name;
  const description = initial.page.kind === "detail"
    ? initial.page.site.shortDescription
    : t("收录圣经、课程、教会、院校、软件与媒体资源的轻量导航。");
  const path = page.kind === "home" ? "/" : page.kind === "about" ? "/about" : page.kind === "detail" ? `/sites/${page.site.slug}` : null;
  const alternates = path ? [
    `<link rel="canonical" href="https://aifamily.sbs${escape(localePath(path, locale))}">`,
    ...locales.map((lang) => `<link rel="alternate" hreflang="${lang}" href="https://aifamily.sbs${escape(localePath(path, lang))}">`),
    `<link rel="alternate" hreflang="x-default" href="https://aifamily.sbs${escape(path)}">`,
  ].join("") : '<meta name="robots" content="noindex">';
  const data = JSON.stringify(initial).replaceAll("<", "\\u003c");
  const staticStyles = styles.map((url) => `<link rel="stylesheet" href="/${escape(url)}">`).join("");
  return `<!doctype html><html lang="${locale}" data-scroll-behavior="smooth"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="icon" href="/brand/gracemap-folded-map-favicon.png" type="image/png" sizes="64x64"><link rel="apple-touch-icon" href="/brand/gracemap-folded-map-apple-touch-icon.png" sizes="180x180">${alternates}${staticStyles}</head><body><div id="app">${renderToString(<PageView {...initial} />)}</div><script type="application/json" id="page-data">${data}</script><script type="module" src="/${escape(script)}"></script></body></html>`;
}
