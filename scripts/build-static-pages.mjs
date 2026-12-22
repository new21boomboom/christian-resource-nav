import sharp from "sharp";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { buildCatalogDatabase } from "./static-catalog.mjs";
import { applyCatalogStatus } from "./catalog-status.mjs";
import { catalogAssets } from "./catalog-assets.mjs";
import { catalogTemplate } from "./catalog-template.mjs";

const out = new URL("../.edge-static/", import.meta.url);
const analytics = process.argv.includes("--analytics");
const manifest = JSON.parse(await readFile(new URL(".vite/manifest.json", out), "utf8"));
const bundle = manifest["edge/browser.tsx"];
if (!bundle?.isEntry) throw new Error("Missing static browser entry bundle");

// Variant URLs include the source fingerprint. Bump card-v1 if the recipe changes.
const logos = new URL("site-logos/", out);
await mkdir(new URL("card-v1/", logos), { recursive: true });
for (const name of await readdir(logos)) {
  if (!/^[\w-]+-[a-f0-9]{12}\.webp$/.test(name)) continue;
  const original = await readFile(new URL(name, logos));
  let image = original;
  if (original.length > 2048) {
    const pipeline = sharp(original);
    const { width, height } = await pipeline.metadata();
    if (Math.max(width, height) > 108) {
      const resized = await pipeline.resize(108, 108, { fit: "inside" })
        .webp({ quality: 92, smartSubsample: true, effort: 5 }).toBuffer();
      if (resized.length < original.length) image = resized;
    }
  }
  await writeFile(new URL("card-v1/" + name, logos), image);
}

const catalog = await catalogAssets(bundle);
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
  const { categoryPagePath } = await api.ssrLoadModule("/src/lib/category-pages.ts");
  const { publicOrigin } = await api.ssrLoadModule("/src/lib/public-origin.ts");
  if (process.env.OFFLINE_CATALOG !== "1") {
    try {
      await applyCatalogStatus(db, publicOrigin);
    } catch (error) {
      console.warn("Using local catalog order and status:", error.message);
    }
  }
  const { renderPage, renderCard } = await api.ssrLoadModule("/edge/render.tsx");
  const { snapshotHtml } = await api.ssrLoadModule("/edge/catalog-snapshot.ts");
  const { locales, defaultLocale } = await api.ssrLoadModule("/src/lib/i18n/locales.ts");
  const { catalogPageSize, homeSiteListParams } = await api.ssrLoadModule("/src/lib/site-list-params.ts");
  const { getSettings, getCategories, getTagGroups, listSiteCards, getPublicSiteJson } = await api.ssrLoadModule("/src/lib/repositories/catalog.ts");
  const [settings, categories, tagGroups] = await Promise.all([getSettings(), getCategories(), getTagGroups()]);
  const publicPagePaths = [];
  const catalogPaths = [];
  for (const locale of locales) {
    const translated = locale === defaultLocale ? undefined : locale;
    const segment = translated?.toLowerCase();
    const base = segment ? `${segment}/` : "";
    catalogPaths.push(segment ? `/${segment}` : "/");
    publicPagePaths.push(...["about", "faith-statement", "submit"].map((page) => `/${base}${page}`));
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
      const html = renderPage({ page, snapshot: data, locale, analytics }, bundle.file, bundle.css ?? [], catalog);
      if (page.kind === "home" || page.kind === "category") {
        const template = catalogTemplate(html, { page, snapshot: data, locale, analytics }, page.sites ?? entries, renderCard);
        const content = JSON.stringify(template);
        if (snapshotHtml(template, page.sites ?? items) !== html) throw new Error("Snapshot differs from React: " + file);
        await writeFile(new URL(`${detailDir}catalog-${page.category?.id ?? 0}.json`, out), content);
      }
      await writeFile(new URL(file, out), html);
    }
    await Promise.all([
      save(segment ? `${segment}.html` : "index.html", { kind: "home" }, snapshot),
      save(`${base}about.html`, { kind: "about" }),
      save(`${base}submit.html`, { kind: "submit" }),
      save(`${base}faith-statement.html`, { kind: "faith-statement" }),
      save(`${detailDir}fallback.html`, { kind: "detail-fallback" }),
      ...(!segment ? [mkdir(new URL("admin/", out), { recursive: true }).then(() => Promise.all([
        save("admin.html", { kind: "admin" }), save("admin/login.html", { kind: "login" }),
      ]))] : []),
    ]);
    await mkdir(new URL(`${base}categories/`, out), { recursive: true });
    for (const category of categories) {
      const path = categoryPagePath(category.id, locale);
      if (!path) continue;
      const options = { ...list, categorySnapshot: true, categoryId: category.id };
      const firstPage = await listSiteCards(options);
      const sites = [...firstPage.items];
      for (let page = 2; page <= firstPage.totalPages; page++) {
        sites.push(...(await listSiteCards({ ...options, page })).items);
      }
      await save(`${path.slice(1)}.html`, { kind: "category", category, sites });
      catalogPaths.push(path);
    }
    for (const { slug } of entries) {
      const site = await getPublicSiteJson(slug, translated);
      if (!site) throw new Error(`Missing visible resource ${slug}`);
      await save(`${detailDir}site-${slug}.html`, { kind: "detail", site: JSON.parse(site) });
    }
    console.log(`Rendered ${locale} homepage, about, and ${entries.length} resources.`);
  }
  const headers = (paths, cacheControl) => paths.map((path) => `${path}\n  Cache-Control: ${cacheControl}\n`).join("");
  // Read the source, not the generated file, so repeated builds preserve image rules exactly once.
  const assetHeaders = await readFile(new URL("../public/_headers", import.meta.url), "utf8");
  await writeFile(new URL("_headers", out),
    assetHeaders.trimEnd() + "\n" +
    headers(["/assets/*"], "public, max-age=31536000, immutable") +
    headers(["/admin", "/admin/login"], "public, max-age=0, must-revalidate") +
    headers(catalogPaths, "public, max-age=3600, must-revalidate") +
    headers(publicPagePaths, "public, max-age=14400, must-revalidate"));
} finally {
  globalThis.__christianNavDb = previousDb;
  db.close();
  await api.close();
}
