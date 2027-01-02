import { catalogAssets } from "./catalog-assets.mjs";
import { createServer } from "vite";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildCatalogDatabase } from "./static-catalog.mjs";
import assert from "node:assert/strict";
delete process.env.AIFAMILY_RUNTIME;
const api = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  resolve: { alias: { "server-only": resolve("edge/server-only.ts") } },
});
const db = await buildCatalogDatabase();
globalThis.__christianNavDb = db;
try {
  const { catalogPages, publishCatalog, serveCatalog } = await api.ssrLoadModule("/edge/hourly-catalog.ts");
  const { renderPage } = await api.ssrLoadModule("/edge/render.tsx");
  const manifest = JSON.parse(await readFile(".edge-static/.vite/manifest.json", "utf8"))["edge/browser.tsx"];
  const catalog = await catalogAssets(manifest);
  const { listSiteCards } = await api.ssrLoadModule("/src/lib/repositories/catalog.ts");
  const objects = new Map();
  const env = {
    VERSION: { id: "test" },
    ASSETS: { fetch: async (url) => {
      const path = new URL(url).pathname;
      return new Response(await readFile(".edge-static" + (path === "/" ? "/index.html" : path)));
    } },
    UPLOADS: {
      put: async (key, html, options) => objects.set(key, { html, ...options }),
      get: async (key) => {
        const obj = objects.get(key);
        return (
          obj && { body: new Response(obj.html).body, httpEtag: '"ok"', customMetadata: obj.customMetadata }
        );
      },
    },
  };
  globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
  db.exec(
    "UPDATE sites SET featured=1-featured, health_status=CASE WHEN id%2=0 THEN 'UP' ELSE 'DOWN' END, health_checked_at='2026-12-18T23:19:19.000Z', health_last_success_at='2026-12-17T14:09:40.000Z'",
  );
  db.exec(`UPDATE sites SET health_status='UNKNOWN', health_last_success_at=NULL, health_manual_status=NULL,
    mainland_access_status='UNTESTED', mainland_access_manual=0, mainland_probe_checked_at=health_checked_at,
    mainland_probe_summary=CASE WHEN id%2=0 THEN '本站自动探测未连通' ELSE '对照探针异常，待复测' END
    WHERE id%5 IN (1,2)`);
  db.exec("UPDATE site_settings SET home_site_order = (SELECT json_group_array(id) FROM (SELECT id FROM sites ORDER BY id DESC))");
  assert.equal(new Set(catalogPages.map((p) => p.minute)).size, 24);
  for (const page of catalogPages) {
    const time = new Date(Date.now() + 3600000);
    time.setUTCMinutes(page.minute, 0, 0);
    await publishCatalog({ scheduledTime: time.getTime() }, env);
    const obj = objects.get(page.key);
    const { initial: data } = JSON.parse(await readFile(".edge-static" + page.template, "utf8"));
    for (const category of data.snapshot.categories) {
      assert.ok(obj.html.includes(`--cat-${category.id}:`));
      if (page.categoryId === category.id) {
        assert.ok(obj.html.includes(`--category-color:var(--cat-${category.id},`));
        assert.ok(obj.html.includes(`--category-tag-color:var(--cat-${category.id},`));
      }
    }
    const options = { categorySnapshot: Boolean(page.categoryId), categoryId: page.categoryId || undefined, sort: "curated",
      locale: page.locale === "zh-Hans" ? undefined : page.locale, pageSize: page.categoryId ? 100 : 24 };
    const { items, totalPages, total } = await listSiteCards(options);
    if (page.categoryId) {
      for (let n = 2; n <= totalPages; n++) items.push(...(await listSiteCards({ ...options, page: n })).items);
      assert.equal(items.length, total);
      data.page.sites = items;
      const home = catalogPages.find(p => p.locale === page.locale && !p.categoryId);
      assert.ok(obj.html.includes(`href="${home.path}" class="header-category active"`));
      // Categories are rendered in HTML with a small inline filter script.
      assert.doesNotMatch(obj.html.replace('<script defer data-page="category" src="/analytics-v1.js"></script>', ""), /id="page-data"|<script[^>]+src=/);
    } else data.snapshot.results.sites = items;
    assert.doesNotMatch(obj.html, /rel="stylesheet"/);
    const expected = renderPage(data, manifest.file, manifest.css, catalog);
    if (obj.html !== expected) {
      let i = 0;
      while (obj.html[i] === expected[i]) i++;
      throw new Error(
        page.path + " mismatch " + obj.html.slice(i - 50, i + 130) + " vs " + expected.slice(i - 50, i + 130),
      );
    }
    const r = await serveCatalog(
      new Request("https://gracemap.link" + page.path),
      env,
      { waitUntil() {} },
      page,
    );
    assert.equal((await r.text()) === expected, true);
    assert.ok(r.headers.get("X-Catalog-Generated"));
  }
  const home = catalogPages[0];
  const previous = objects.get(home.key);
  const time = new Date(Date.now() + 3600000);
  time.setUTCMinutes(home.minute, 0, 0);
  db.exec("UPDATE sites SET published=0");
  await assert.rejects(publishCatalog({ scheduledTime: time.getTime() }, env), /Unexpected catalog size/);
  assert.equal(objects.get(home.key), previous);
  env.VERSION.id = "next-deploy";
  const fallback = await serveCatalog(new Request("https://gracemap.link/"), env, { waitUntil() {} }, home);
  assert.equal(fallback.headers.has("X-Catalog-Generated"), false);
  assert.ok((await fallback.text()) === await readFile(".edge-static/index.html", "utf8"));
  console.log("All 24 snapshots match React. Incomplete refreshes and version changes fall back safely.");
} finally {
  db.close();
  await api.close();
}
