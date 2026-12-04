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
  const { getSettings, getCategories, getTagGroups, listSiteCards, getSiteBySlug } = await api.ssrLoadModule("/src/lib/repositories/catalog.ts");
  const requestKey = "sort=curated&pageSize=100";
  const [settings, categories, tagGroups, initial] = await Promise.all([
    getSettings(), getCategories(), getTagGroups(), listSiteCards({ sort: "curated", pageSize: 100 }),
  ]);
  const snapshot = { settings, categories, tagGroups, results: { requestKey, sites: initial.items, total: initial.total, error: "" } };
  const smallSnapshot = { ...snapshot, results: { ...snapshot.results, sites: [] } };
  const entries = [...initial.items];
  for (let page = 2; page <= initial.totalPages; page++) {
    entries.push(...(await listSiteCards({ sort: "curated", page, pageSize: 100 })).items);
  }
  await mkdir(new URL("_detail/", out), { recursive: true });
  async function save(file, page, data = smallSnapshot) {
    await writeFile(new URL(file, out), renderPage({ page, snapshot: data }, bundle.file, bundle.css ?? []));
  }
  await Promise.all([
    save("index.html", { kind: "home" }, snapshot), save("about.html", { kind: "about" }),
    save("_detail/admin.html", { kind: "admin" }), save("_detail/fallback.html", { kind: "detail-fallback" }), save("_detail/login.html", { kind: "login" }),
  ]);
  for (const { slug } of entries) {
    const site = await getSiteBySlug(slug);
    if (!site) throw new Error(`Missing visible resource ${slug}`);
    await save(`_detail/site-${slug}.html`, { kind: "detail", site });
  }
  await writeFile(new URL("_headers", out), `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/\n  Cache-Control: public, max-age=0, must-revalidate\n/about\n  Cache-Control: public, max-age=0, must-revalidate\n`);
  console.log(`Rendered homepage, about, moderation and ${entries.length} resources.`);
} finally {
  globalThis.__christianNavDb = previousDb;
  db.close();
  await api.close();
}
