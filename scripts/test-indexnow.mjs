import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createServer } from "vite";
import { buildCatalogDatabase } from "./static-catalog.mjs";

const dir = await mkdtemp(join(tmpdir(), "gracemap-index-"));
const db = await buildCatalogDatabase();
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom",
  resolve: { alias: { "server-only": resolve("edge/server-only.ts") } } });
try {
  const { notifyIndexNow, readIndexState } = await vite.ssrLoadModule("/vps/indexnow.mjs");
  const { sitemapResponse } = await vite.ssrLoadModule("/edge/sitemap.ts");
  await writeFile(join(dir, "indexnow.txt"), "test-key-123");
  const runs = [];
  let status = 202;
  const run = () => notifyIndexNow(db, dir, async (url, request) => {
    assert.equal(url, "https://api.indexnow.org/indexnow");
    const body = JSON.parse(request.body);
    assert.equal(body.keyLocation, "https://gracemap.link/indexnow.txt");
    runs.push(body.urlList.map(u => new URL(u).pathname));
    return new Response(null, { status });
  });
  const paths = ["/sites/bible-gateway", "/zh-hant/sites/bible-gateway", "/en/sites/bible-gateway"];
  const change = sql => db.exec("UPDATE sites SET " + sql + " WHERE slug='bible-gateway'");
  change("updated_at='2026-01-02 12:01:00'");
  await run();
  assert.deepEqual(runs[0], ["/", "/zh-hant", "/en"]);
  change("health_status='UNKNOWN',mainland_access_status='PARTIAL',updated_at=CURRENT_TIMESTAMP");
  await run();
  assert.equal(runs.length, 1);
  const { dates } = await readIndexState(dir);
  const adapter = { prepare: sql => ({ all: () => ({ results: db.prepare(sql).all() }) }) };
  const xml = await (await sitemapResponse(adapter, "GET", dates)).text();
  for (const path of paths) assert.ok(xml.includes(path + "</loc><lastmod>2026-01-02</lastmod>"));
  change("image_paths_en='[\"/new.webp\"]'");
  await run();
  assert.deepEqual(runs.at(-1), paths);
  change("published=0");
  status = 503;
  await assert.rejects(run(), /503/);
  const failed = runs.at(-1);
  assert.ok(paths.every(p => failed.includes(p)));
  assert.equal((await readIndexState(dir)).dates[paths[0]], undefined);
  status = 200;
  await run();
  assert.deepEqual(runs.at(-1), failed);
  await run();
  assert.equal(runs.length, 4);
  change("published=1");
  await run();
  assert.ok(paths.every(p => runs.at(-1).includes(p)));
  console.log("Sitemap, deduplication, image edits, removal, retry and republishing OK");
} finally {
  db.close();
  await vite.close();
  await rm(dir, { recursive: true, force: true });
}
