import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { buildCatalogDatabase } from "./static-catalog.mjs";

const out = new URL("../.edge-static/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL(".vite/manifest.json", out), "utf8"));
const bundle = manifest["edge/browser.tsx"];
if (!bundle?.isEntry) throw new Error("Missing static browser entry bundle");

const api = await createServer({
  server: { middlewareMode: true }, appType: "custom",
  resolve: { alias: {
    "server-only": fileURLToPath(new URL("../edge/server-only.ts", import.meta.url)),
  } },
});
const db = await buildCatalogDatabase();
const previousDb = globalThis.__christianNavDb;
globalThis.__christianNavDb = db;
try {
  const { renderPage } = await api.ssrLoadModule("/edge/render.tsx");
  const { locales, defaultLocale } = await api.ssrLoadModule("/src/lib/i18n/locales.ts");
  const { catalogPageSize, homeSiteListParams } = await api.ssrLoadModule("/src/lib/site-list-params.ts");
  const { getSettings, getCategories, getTagGroups, listSiteCards, getPublicSiteJson } = await api.ssrLoadModule("/src/lib/repositories/catalog.ts");
  const [settings, categories, tagGroups] = await Promise.all([getSettings(), getCategories(), getTagGroups()]);
  for (const locale of locales) {
    const translated = locale === defaultLocale ? undefined : locale;
    const segment = translated?.toLowerCase();
    const base = segment ? `${segment}/` : "";
    const detailDir = `_detail/${base}`;
    const list = { sort: "curated", pageSize: catalogPageSize, locale: translated };
    const { items, total, totalPages } = await listSiteCards(list);
    const requestKey = homeSiteListParams(new URLSearchParams(), locale).toString();
    const snapshot = { settings, categories, tagGroups, results: { requestKey, sites: items, total, page: 1, error: "" } };
    const smallSnapshot = { ...snapshot, results: { ...snapshot.results, sites: [] } };
    const entries = [...items];
    for (let page = 2; page <= totalPages; page++) entries.push(...(await listSiteCards({ ...list, page })).items);
    await mkdir(new URL(detailDir, out), { recursive: true });
    if (segment) await mkdir(new URL(base, out), { recursive: true });
    async function save(file, page, data = smallSnapshot) {
      await writeFile(new URL(file, out), renderPage({ page, snapshot: data, locale }, bundle.file, bundle.css ?? []));
    }
    await Promise.all([
      save(segment ? `${segment}.html` : "index.html", { kind: "home" }, snapshot),
      save(`${base}about.html`, { kind: "about" }),
      save(`${detailDir}fallback.html`, { kind: "detail-fallback" }),
      ...(!segment ? [mkdir(new URL("admin/", out), { recursive: true }).then(() => Promise.all([
        save("admin.html", { kind: "admin" }), save("admin/login.html", { kind: "login" }),
      ]))] : []),
    ]);
    for (const { slug } of entries) {
      const site = await getPublicSiteJson(slug, translated);
      if (!site) throw new Error(`Missing visible resource ${slug}`);
      await save(`${detailDir}site-${slug}.html`, { kind: "detail", site: JSON.parse(site) });
    }
    console.log(`Rendered ${locale} homepage, about, and ${entries.length} resources.`);
  }
  const pages = ["/admin", "/admin/login", "/", "/about", "/en", "/en/about", "/zh-hant", "/zh-hant/about"];
  await writeFile(new URL("_headers", out), `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n${pages.map((path) => `${path}\n  Cache-Control: public, max-age=0, must-revalidate\n`).join("")}`);
} finally {
  globalThis.__christianNavDb = previousDb;
  db.close();
  await api.close();
}
