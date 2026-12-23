// Run after npm run vps:build. Never connect to the deployed database.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { buildCatalogDatabase } from "./static-catalog.mjs";

const dir = await mkdtemp(join(tmpdir(), "gm-detail-"));
const file = join(dir, "live.sqlite");
const port = 31000 + Math.floor(Math.random() * 10000);
const base = "http://127.0.0.1:" + port;
const slug = "bible-society-in-taiwan";
const detail = "/sites/" + slug;
const request = (path, method = "GET") => fetch(base + path, { method, headers: { "CF-Connecting-IP": "127.0.0.1" } });
let server, db;
try {
  const source = await buildCatalogDatabase();
  source.prepare("VACUUM INTO ?").run(file);
  source.close();
  db = new DatabaseSync(file);
  for (const locale of ["", "en", "zh-hant"]) {
    const path = join("_detail", locale, "fallback.html");
    await cp(join(".edge-static", path), join(dir, "web", path));
  }
  // Deliberately leave a stale file for one language and no snapshots for the others.
  const stale = join("_detail", "site-" + slug + ".html");
  await cp(join(".edge-static", stale), join(dir, "web", stale));
  server = spawn(process.execPath, [resolve("data/hk/server.cjs"), "serve"], {
    cwd: dir, stdio: "inherit", env: { ...process.env, PORT: String(port), DATA_DIR: dir,
      PUBLIC_ORIGIN: base, SESSION_SECRET: randomUUID(), ADMIN_PASSWORD_PEPPER: randomUUID() },
  });
  for (let attempt = 0; ; attempt++) {
    try { assert.equal((await request(detail, "HEAD")).status, 200); break; }
    catch (error) {
      if (attempt >= 40 || server.exitCode !== null || error.cause?.code !== "ECONNREFUSED") throw error;
      await sleep(100);
    }
  }
  const a = "/api/uploads/first.webp", b = "/api/uploads/second.webp";
  const englishImage = "/site-images/english-example.webp", englishUrl = "https://example.org/english";
  db.prepare("UPDATE sites SET image_paths_en=?, url_en=? WHERE slug=?").run(JSON.stringify([englishImage]), englishUrl, slug);
  for (const images of [[a], [b], [a, b], [b, a], []]) {
    db.prepare("UPDATE sites SET image_path=?, image_paths=? WHERE slug=?").run(images[0] ?? null, JSON.stringify(images), slug);
    for (const [prefix, lang] of [["", "zh-Hans"], ["/zh-hant", "zh-Hant"], ["/en", "en"]]) {
      const response = await request(prefix + detail);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.equal(response.headers.get("content-language"), lang);
      const html = await response.text();
      const page = JSON.parse(html.match(/id="page-data">(.+?)<\/script>/s)[1]).page;
      const api = await (await request("/api/v1" + detail + "?lang=" + lang)).json();
      assert.equal(page.live, true);
      assert.deepEqual(page.site, api.data);
      const expectedImages = lang === "en" ? [englishImage] : images;
      assert.deepEqual(page.site.imagePaths, expectedImages);
      assert.deepEqual(Array.from(html.matchAll(/<figure class="resource-figure"><img src="([^"]+)"/g), m => m[1]), expectedImages);
      if (lang === "en") assert.equal(page.site.url, englishUrl);
    }
  }
  db.prepare("UPDATE sites SET image_paths_en='[]', url_en=NULL WHERE slug=?").run(slug);
  for (const [first, saved, expected] of [[a, [a, b], [a, b]], [b, [], [b]], [null, [], []]]) {
    db.prepare("UPDATE sites SET image_path=?, image_paths=? WHERE slug=?").run(first, JSON.stringify(saved), slug);
    const enHtml = await (await request("/en" + detail)).text();
    const enApi = await (await request("/api/v1" + detail + "?lang=en")).json();
    assert.deepEqual(enApi.data.imagePaths, expected);
    assert.equal(enApi.data.imagePath, expected[0] ?? null);
    assert.deepEqual(Array.from(enHtml.matchAll(/<figure class="resource-figure"><img src="([^"]+)"/g), m => m[1]), expected);
  }
  for (const change of ["published=0", "published=1, deleted_at=CURRENT_TIMESTAMP", "deleted_at=NULL, slug='new-slug'"]) {
    db.prepare("UPDATE sites SET " + change + " WHERE slug=?").run(slug);
    assert.equal((await request(detail)).status, 404);
    assert.equal((await request(detail, "HEAD")).status, 404);
  }
  assert.equal((await request("/sites/new-slug")).status, 200);
  console.log("Live detail HTML, hydration, API, image changes and visibility OK");
} finally {
  if (server && server.exitCode === null) {
    const exit = once(server, "exit");
    server.kill();
    await exit;
  }
  db?.close();
  await rm(dir, { recursive: true, force: true });
}
