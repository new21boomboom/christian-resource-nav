// Uses a temporary SQLite catalog and the actual VPS HTTP bundle.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, request as forward } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "playwright";
import { buildCatalogDatabase } from "./static-catalog.mjs";
import { hashPassword } from "../src/lib/admin-password.ts";

const dir = await mkdtemp(join(tmpdir(), "gm-analytics-"));
const port = 31500 + Math.floor(Math.random() * 12000);
const base = "http://127.0.0.1:" + (port + 1);
const backend = "http://127.0.0.1:" + port;
const slug = "bible-society-in-taiwan";
const path = "/sites/" + slug;
const agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36";
const secret = randomBytes(32).toString("base64url");
let server, front, browser, analytics;

function testRequest(route, { ip = "192.0.2.13", headers = {}, ...init } = {}) {
  return fetch(backend + route, { ...init, headers: { "X-Real-IP": ip, "User-Agent": agent, ...headers } });
}
const view = (pathname = "/", fields = {}) => ({ id: randomUUID(), kind: "view", engaged: true, page: "home", lang: "zh-Hans", path: pathname, ...fields });
const send = (rows, ip, options = {}) => testRequest("/api/analytics/collect", { ip, method: "POST", body: JSON.stringify(rows),
  headers: { Origin: base, "Content-Type": "application/json", "Sec-Fetch-Site": "same-origin", ...options } });

try {
  const file = join(dir, "live.sqlite");
  const source = await buildCatalogDatabase();
  source.prepare("VACUUM INTO ?").run(file);
  source.close();
  const live = new DatabaseSync(file);
  const password = randomUUID() + "!Aa";
  live.prepare("INSERT INTO admins(username,password_hash) VALUES(?,?)").run("analytics-test", await hashPassword(password, secret));
  const item = live.prepare("SELECT id FROM sites WHERE slug=?").get(slug);
  live.close();
  for (const locale of ["", "zh-hant", "en"]) {
    const template = join("_detail", locale, "fallback.html");
    await cp(join(".edge-static", template), join(dir, "web", template));
    const home = (locale || "index") + ".html";
    await cp(join(".edge-static", home), join(dir, "web", home));
    await cp(join(".edge-static", locale, "categories"), join(dir, "web", locale, "categories"), { recursive:true });
  }
  server = spawn(process.execPath, [resolve("data/hk/server.cjs"), "serve"], {
    cwd: dir, stdio: "inherit", env: { ...process.env, PORT: String(port), DATA_DIR: dir,
      PUBLIC_ORIGIN: base, SESSION_SECRET: randomUUID(), ADMIN_PASSWORD_PEPPER: secret },
  });
  for (let i = 0; ; i++) {
    try { assert.equal((await testRequest(path, { method: "HEAD" })).status, 200); break; }
    catch (error) { if (i > 40 || server.exitCode !== null) throw error; await sleep(100); }
  }
  assert.equal((await testRequest("/api/admin/analytics")).status, 401);
  assert.equal((await testRequest("/api/admin/analytics/crawlers")).status, 401);
  const auth = await testRequest("/api/admin/auth/login", { method: "POST", headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ username: "analytics-test", password }) });
  assert.equal(auth.status, 200);
  const cookie = auth.headers.get("set-cookie").split(";")[0];
  const read = async (route, ip) => {
    const response = await testRequest("/api/admin/analytics" + route, { ip, headers: { Cookie: cookie } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/);
    return (await response.json()).data;
  };

  assert.equal((await send([view()], "192.0.2.20", { Origin: "https://other.test" })).status, 403);
  assert.equal((await send([view()], "192.0.2.20", { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await send([view()], "192.0.2.13")).status, 204); // IP enrolled by successful login.
  assert.equal((await send([view()], "192.0.2.14", { Cookie: cookie })).status, 204);
  await send([view()], "192.0.2.14");
  await send([view()], "192.0.2.20", { "User-Agent": "ExampleBot" });
  await send([view()], "192.0.2.20", { "Sec-GPC": "1" });

  const category = view("/categories/bible-study", { page: "category", engaged: false, from: "", host: "www.google.com" });
  const detail = view(path, { page: "detail", from: category.path, prior: category.id });
  const click = { id: randomUUID(), kind: "out", link: "official", view: detail.id };
  await send([category, detail, click, click, { ...click, id: randomUUID() }, { ...click, id: randomUUID(), link: "app-store" }], "192.0.2.20");
  const home = view("/en", { lang: "en", host: "github.com" });
  const search = { id: randomUUID(), kind: "search", term: " Grace  Map ", empty: false, view: home.id };
  await send([home, search, { ...search, id: randomUUID(), term: "private@example.net", empty: true },
    view("/en" + path, { lang: "en", page: "detail", from: "/en", prior: home.id, search: search.id })], "192.0.2.20");
  const other = view("/zh-hant", { lang: "zh-Hant", from: "", host: "" });
  await send([other, { ...search, id: randomUUID(), view: other.id, term: "研经资料", empty: true }], "192.0.2.21");
  await sleep(1600);
  const before = await read("?range=today");
  assert.equal(before.totals.pv, 5);
  assert.equal(before.totals.uv, 2);
  assert.equal(before.totals.official, 2);
  assert.equal(before.totals.clickRate, 0.5);
  assert.equal(before.searchDetailRate, 1 / 3);
  assert.deepEqual(before.terms.map(row => row.key).sort(), ["grace map", "private@example.net", "研经资料"]);
  assert.deepEqual(before.emptyTerms.map(row => row.key).sort(), ["private@example.net", "研经资料"]);
  assert.ok(before.emptyTerms.every(row => row.count === 1));
  assert.equal(before.funnel.list, 3);
  assert.equal(before.funnel.detail, 2);
  assert.equal(before.funnel.official, 1);
  assert.equal(before.categories["category-1"].official, 2);
  assert.equal(before.sources.find(row => row.key === "Google").count, 1);
  assert.equal(before.sources.find(row => row.key === "直接访问或未知").count, 1);
  assert.equal(before.sources.reduce((sum, row) => sum + row.count, 0), 3);
  assert.ok(before.ipExcludedUntil > Date.now());
  assert.equal(before.countries[0].label, "未知地区");

  const third = view();
  await send([third, { ...search, id: randomUUID(), view: third.id }], "192.0.2.22");
  await sleep(1500);
  const after = await read("?range=today");
  assert.equal(after.totals.uv, 3);
  assert.deepEqual(after.terms[0], { key: "grace map", count: 2, empty: 0 });
  assert.deepEqual(after.emptyTerms, before.emptyTerms);
  const ranking = await read("/resources?range=today&sort=official");
  assert.equal(ranking.rows[0].id, item.id);
  assert.equal(ranking.rows[0].appStore, 1);
  assert.equal(ranking.rows[0].pv, 2);
  assert.equal(ranking.rows[0].rate, 0.5);
  assert.equal((await testRequest("/api/admin/analytics?range=custom&start=2026-02-30&end=2026-03-01", { headers: { Cookie: cookie } })).status, 400);
  const noHistory = await read("?range=yesterday");
  assert.equal(noHistory.available, 0);
  assert.equal(noHistory.trend.every(point => point.pv === null), true);

  analytics = new DatabaseSync(join(dir, "analytics.sqlite"));
  assert.equal(analytics.prepare("SELECT count(*) AS n FROM pending_terms").get().n, 0);
  assert.equal(analytics.prepare("SELECT value FROM metrics WHERE unit='d' AND scope='term' AND label='private@example.net' AND metric='empty'").get().value, 1);
  analytics.exec("UPDATE exclusions SET expires=0");
  await send([view()], "192.0.2.14");
  await sleep(1500);
  assert.equal((await read("?range=today", "192.0.2.13")).totals.pv, 7);

  const quiet = ["youversion-bible", "bible-org", slug].map(name =>
    view("/sites/" + name, { page: "detail", engaged: false, missingLogo: true }));
  for (const [index, row] of quiet.entries()) await send([row], "192.0.2." + (40 + index));
  const engage = { id: randomUUID(), kind: "engage", view: quiet[2].id };
  await send([engage], "192.0.2.50"); // Not the viewer.
  await sleep(1500);
  const held = await read("?range=today");
  assert.deepEqual(held.quality.pending, { uv: 2, pv: 2 });
  assert.deepEqual(held.quality.suspect, { uv: 1, pv: 1 });
  assert.equal(held.quality.raw.pv, 10);
  assert.equal(held.totals.pv, 7);
  assert.equal(held.pages.find(p => p.key === "detail").count, 2);
  const lateClick = { ...click, id: randomUUID(), view: quiet[2].id };
  await send([lateClick, lateClick, engage], "192.0.2.42");
  await send([quiet[0], { ...engage, id: randomUUID(), view: quiet[0].id }], "192.0.2.40");
  await sleep(1500);
  const confirmed = await read("?range=today");
  assert.deepEqual(confirmed.quality.suspect, { uv: 0, pv: 0 });
  assert.deepEqual(confirmed.quality.pending, { uv: 1, pv: 1 });
  assert.deepEqual(confirmed.quality.raw, held.quality.raw);
  assert.equal(confirmed.totals.pv, 9);
  assert.equal(confirmed.totals.uv, held.totals.uv + 2);
  assert.equal(confirmed.totals.official, 3);
  assert.equal(confirmed.totals.clickRate, 2 / 4);
  assert.equal(confirmed.trend.reduce((n, p) => n + p.pv, 0), 9);
  assert.equal(confirmed.device.reduce((n, p) => n + p.count, 0), 9);
  assert.equal(confirmed.pages.find(p => p.key === "detail").count, 4);
  assert.equal(noHistory.quality, null);

  // Browser uses the built HTML, real dashboard/API and assets, through a local stand-in for Nginx.
  const contentTypes = { js:"text/javascript", css:"text/css", html:"text/html; charset=utf-8", json:"application/json" };
  let visitor = "192.0.2.23";
  const beacons = [];
  const waitFor = async (check) => {
    for (let tries = 0; !check(); tries++) {
      if (tries > 100) throw new Error("Browser did not send the expected analytics events: " + JSON.stringify(beacons));
      await sleep(50);
    }
  };
  front = createServer((req, res) => {
    const url = new URL(req.url, base);
    if (url.pathname.startsWith("/api/") || url.pathname.includes("/sites/")) {
      if (url.pathname === "/api/analytics/collect") {
        const chunks = [];
        req.on("data", chunk => chunks.push(chunk));
        req.on("end", () => beacons.push(...JSON.parse(Buffer.concat(chunks).toString())));
      }
      const proxy = forward(backend + req.url, { method:req.method, headers:{ ...req.headers, "x-real-ip":visitor } }, upstream => {
        res.writeHead(upstream.statusCode, upstream.headers);
        upstream.pipe(res);
      });
      proxy.on("error", () => res.writeHead(502).end());
      return req.pipe(proxy);
    }
    const pathname = url.pathname === "/" ? "/index.html" : url.pathname.includes(".") ? url.pathname : url.pathname + ".html";
    void readFile(".edge-static" + pathname).then(content => res.writeHead(200, { "Content-Type":contentTypes[pathname.split(".").at(-1)] || "application/octet-stream" }).end(content),
      () => res.writeHead(404).end());
  }).listen(port + 1, "127.0.0.1");
  await once(front, "listening");
  browser = await chromium.launch({ channel: process.env.TEST_CHANNEL || "msedge" });
  const publicPage = await browser.newPage();
  await publicPage.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  await publicPage.goto(base + "/zh-hant/categories/bible-study");
  await waitFor(() => beacons.length > 0);
  assert(!beacons[0].engaged);
  await publicPage.mouse.wheel(0, 150);
  await waitFor(() => beacons.some(row => row.kind === "engage" && row.view === beacons[0].id));
  await publicPage.locator("form.header-search input").fill("search-term-that-does-not-exist");
  await publicPage.locator("form.header-search button").click();
  await waitFor(() => beacons.some(row => row.kind === "search"));
  assert.ok(beacons.some(row => row.kind === "view" && row.page === "category" && row.lang === "zh-Hant"));
  assert.ok(beacons.some(row => row.kind === "search" && row.empty));
  await publicPage.locator("form.header-search input").fill("圣经");
  await publicPage.locator("form.header-search button").click();
  await waitFor(() => beacons.some(row => row.kind === "search" && row.term === "圣经"));
  assert.equal(beacons.find(row => row.kind === "search" && row.term === "圣经").empty, false);
  const searches = beacons.filter(row => row.kind === "search").length;
  const sent = beacons.length;
  await publicPage.reload();
  await waitFor(() => beacons.length > sent);
  assert.equal(beacons.filter(row => row.kind === "search").length, searches);
  await publicPage.close();

  visitor = "192.0.2.13";
  const admin = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await admin.context().addCookies([{ name: cookie.split("=")[0], value: cookie.split("=")[1], url: base }]);
  await admin.goto(base + "/admin");
  await admin.getByRole("heading", { name: "访问趋势", exact: true }).waitFor();
  await admin.getByRole("heading", { name: "访问质量" }).waitFor();
  assert.deepEqual((await admin.locator(".analytics-grid h2").allTextContents()).slice(0, 5),
    ["访问质量", "访问趋势", "访问地区", "设备及语言", "访问来源"]);
  const button = name => admin.getByRole("button", { name, exact: true });
  const panels = () => admin.locator(".analytics-grid h2").allTextContents();
  await button("调整布局").click();
  assert.equal(await admin.locator(".analytics-grip").count(), 19);
  assert(await admin.evaluate(() => document.documentElement.scrollWidth <= 390));
  const visitorGrip = button("拖动访客数 UV");
  await visitorGrip.press("Space");
  await visitorGrip.press("ArrowRight");
  await visitorGrip.press("Space");
  assert.match(await admin.locator(".analytics-kpi").first().innerText(), /浏览量 PV/);
  await admin.setViewportSize({ width: 1400, height: 960 });
  await button("拖动访问地区").scrollIntoViewIfNeeded();
  await button("拖动访问趋势").dragTo(button("拖动访问地区"), { steps: 10, timeout: 5000 });
  assert.deepEqual((await panels()).slice(0, 3), ["访问质量", "访问地区", "访问趋势"]);
  await button("完成").click();
  await admin.reload();
  await admin.getByRole("heading", { name: "访问趋势" }).waitFor();
  assert.deepEqual((await panels()).slice(0, 3), ["访问质量", "访问地区", "访问趋势"]);
  await button("调整布局").click();
  await button("恢复默认布局").click();
  await button("完成").click();
  assert.deepEqual((await panels()).slice(0, 3), ["访问质量", "访问趋势", "访问地区"]);
  await admin.setViewportSize({ width: 390, height: 844 });
  const firstTab = admin.locator(".admin-sidebar nav").getByRole("button").first();
  assert.equal(await firstTab.getAttribute("aria-label"), "访问统计");
  assert.equal(await firstTab.getAttribute("aria-current"), "page");
  await admin.getByRole("img", { name: "访问趋势折线图" }).waitFor();
  assert.equal(await admin.evaluate(() => document.documentElement.scrollWidth <= 390), true);
  await admin.getByRole("button", { name: "昨日", exact: true }).click();
  await admin.getByText("采集从", { exact:false }).waitFor();
  await admin.getByRole("button", { name: "今日", exact: true }).click();
  await admin.getByRole("heading", { name: "首页和分类页转化" }).waitFor();
  if (process.env.ANALYTICS_SCREENSHOT) {
    await admin.screenshot({ path:process.env.ANALYTICS_SCREENSHOT + "-390.png", fullPage:true });
    await admin.setViewportSize({width:1400,height:960});
    await admin.screenshot({ path:process.env.ANALYTICS_SCREENSHOT + "-1400.png", fullPage:true });
  }
  await mkdir(join(dir,"crawlers"), {recursive:true});
  await writeFile(join(dir,"crawlers/report.json"), JSON.stringify({
    start: Math.floor((Date.now()+8*3600000)/86400000)-6, since:"2026-12-28", updated:"12-29 18:37",
    groups:["国内搜索"], bots:[{name:"Baiduspider",group:"国内搜索",hits:1,ok:1,pages:1,errors:0,last:"12-29 17:00",verified:null}],
    trend:[{date:"2026-12-29",counts:[1]}], coverage:[],
  }));
  for (const host of ["m.baidu.com","www.so.com","m.sogou.com","m.sm.cn","so.toutiao.com","so.com.example.org","chatgpt.com"])
    await send([view("/", {host})], "192.0.2.79");
  await sleep(1500);
  const crawlers = await read("/crawlers");
  for (const name of ["百度","360 搜索","搜狗","神马","头条搜索"])
    assert(crawlers.searchReferrals.some(r => r.source === name));
  assert(!crawlers.searchReferrals.some(r => r.label === "so.com.example.org"));
  assert(crawlers.referrals.some(r => r.label === "chatgpt.com"));
  await admin.setViewportSize({width:390,height:844});
  await admin.getByRole("button", {name:"搜索引擎与 AI"}).click();
  await admin.getByText("国内搜索 · 1 次").waitFor();
  await button("调整布局").click();
  assert.equal(await admin.locator(".analytics-grip").count(), 5);
  await button("完成").click();
  await admin.getByText("百度 · m.baidu.com").waitFor();
  assert(await admin.evaluate(() => document.documentElement.scrollWidth <= 390));
  await button("网站设置").click();
  await admin.getByRole("heading", { name: "AI 搜索推荐" }).waitFor();
  await admin.locator('input[name="base"]').fill("https://example.org/v1");
  await admin.locator('input[name="model"]').fill("demo");
  await admin.locator('input[name="key"]').fill("test-only");
  await button("保存 AI 设置").click();
  await admin.getByText("已保存，当前仅使用站内推荐。").waitFor({ timeout: 5000 });
  assert.equal(await admin.locator('input[name="key"]').inputValue(), "");
  assert(await admin.evaluate(() => document.documentElement.scrollWidth <= 390));
  const searchPage = await browser.newPage();
  await searchPage.setViewportSize({width:390,height:844});
  await searchPage.goto(base + "/?q=" + encodeURIComponent("第3次牧養革命"));
  await searchPage.locator(".search-help .site-card").first().waitFor({ timeout: 8000 });
  assert(await searchPage.evaluate(() => document.documentElement.scrollWidth <= 390));
  assert.equal(await searchPage.locator(".search-help button").count(), 0);
  await admin.locator('input[name="enabled"]').first().check();
  await button("保存 AI 设置").click();
  await admin.getByText("已保存，AI 搜索已启用。").waitFor({ timeout: 5000 });
  const automatic = [];
  await searchPage.route("**/api/v1/search-related", async route => {
    const data = route.request().postDataJSON();
    automatic.push(data.ai);
    // Exercise the real local fallback without sending test traffic to a provider.
    await route.continue({ postData: JSON.stringify({ ...data, ai: false }) });
  });
  await searchPage.reload();
  await searchPage.locator(".search-help .site-card").first().waitFor({ timeout: 8000 });
  assert.equal(await searchPage.locator(".search-help button").count(), 0);
  assert.deepEqual(automatic, [true]);
  assert.doesNotMatch(await searchPage.locator(".search-help").innerText(), /可以试试这些网站|点击后仅将搜索词/);
  console.log("Search settings and related book cards OK");
  console.log("Analytics ingestion, privacy, exclusions, attribution, authorization, search and 390 px dashboard OK");
} finally {
  await browser?.close();
  if (front) await new Promise(resolveClose => front.close(resolveClose));
  analytics?.close();
  if (server && server.exitCode === null) {
    const exit = once(server, "exit");
    server.kill();
    await exit;
  }
  await rm(dir, { recursive: true, force: true });
}
