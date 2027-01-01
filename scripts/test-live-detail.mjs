// Run after npm run vps:build. Never connect to the deployed database.
import assert from "node:assert/strict";
import { renderSVG } from "uqr";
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
    for (const [prefix, lang, shareCaption] of [["", "zh-Hans", "扫码分享本页"], ["/zh-hant", "zh-Hant", "掃碼分享本頁"], ["/en", "en", "Scan to share this page"]]) {
      const response = await request(prefix + detail);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.equal(response.headers.get("content-language"), lang);
      const html = await response.text();
      assert.ok(html.includes(`</svg>${lang === "en" ? "Back" : "返回"}</a></div><section class="detail-hero"`));
      assert.ok(html.includes(`alt="${shareCaption}"/><p>${shareCaption}</p>`));
      const qr = html.match(/<img src="data:image\/svg\+xml,([^"]+)"/)?.[1];
      const svg = decodeURIComponent(qr ?? "");
      assert.match(svg, /<linearGradient id="brand-qr"[^>]*>.*<stop .*<\/linearGradient>/);
      assert.match(svg, /<path fill="url\(#brand-qr\)"/);
      assert.equal(svg.replace(/<defs>.*?<\/defs>/, "").replace('fill="url(#brand-qr)"', 'fill="black"'),
        renderSVG("https://gracemap.link" + prefix + detail, { border: 4, ecc: "M" }));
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
  for (const [status, ...labels] of [
    ["ACCESSIBLE", "可直连", "可直連", "Direct"],
    ["INACCESSIBLE", "不可直连", "不可直連", "No Direct"],
    ["PARTIAL", "部分直连", "部分直連", "Partial"],
    ["UNTESTED", "未测试", "未測試", "Not Tested"],
  ]) {
    db.prepare("UPDATE sites SET mainland_access_status=? WHERE slug=?").run(status, slug);
    for (const [prefix, title, label] of [
      ["", "大陆可否直连", labels[0]],
      ["/zh-hant", "大陸可否直連", labels[1]],
      ["/en", "Mainland China Access", labels[2]],
    ]) {
      const html = await (await request(prefix + detail)).text();
      assert.ok(html.includes(`</svg>${title}</dt>`));
      assert.ok(html.includes(`data-access="${status}" aria-hidden="true"></i>${label}</span>`));
    }
  }
  db.prepare(`INSERT INTO mainland_history
    SELECT id, ?, 200, 200, 200, 1171, 1309, 995 FROM sites WHERE slug=?`).run(Date.now() - 60_000, slug);
  for (const [prefix, label] of [["", "可直连"], ["/zh-hant", "可直連"], ["/en", "Direct"]]) {
    const html = await (await request(prefix + detail)).text();
    assert.ok(html.includes(` · ${label} · 1158 ms"`));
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
