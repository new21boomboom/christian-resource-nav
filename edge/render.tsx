import { renderToString } from "react-dom/server";
import { PageView } from "./page";
import type { InitialPage } from "./types";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value: string) => value.replace(/[&<>"]/g, (character) => entities[character]);

export function renderPage(initial: InitialPage, script: string, styles: string[]) {
  const title = initial.page.kind === "detail"
    ? `${initial.page.site.nameZh} · ${initial.snapshot.settings.siteName}`
    : initial.snapshot.settings.siteName;
  const description = initial.page.kind === "detail"
    ? initial.page.site.shortDescription
    : "收录圣经、课程、教会、院校、软件与媒体资源的轻量导航。";
  const data = JSON.stringify(initial).replaceAll("<", "\\u003c");
  const staticStyles = styles.map((url) => `<link rel="stylesheet" href="/${escape(url)}">`).join("");
  return `<!doctype html><html lang="zh-CN" data-scroll-behavior="smooth"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="icon" href="/favicon.png" type="image/png" sizes="64x64">${staticStyles}</head><body><div id="app">${renderToString(<PageView {...initial} />)}</div><script type="application/json" id="page-data">${data}</script><script type="module" src="/${escape(script)}"></script></body></html>`;
}
