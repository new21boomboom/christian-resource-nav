// Offline production-bundle smoke test. All requests are intercepted.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const browser = await chromium.launch({ channel: process.env.TEST_CHANNEL || "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1229, height: 900 } });
  p.setDefaultTimeout(3500);
  const categories = ["圣经与查经", "APP与软件"].map((name, i) => ({
    name,
    id: i + 1,
    enabled: true,
    position: i,
  }));
  const sites = Array.from({ length: 47 }, (_, i) => ({
    id: i + 1,
    slug: "example-" + i,
    nameZh: "圣经资源 " + i,
    nameOriginal: "English " + i,
    url: "https://example.org/" + i,
    category: categories[0],
    categories: i % 2 ? categories : [categories[0]],
    tags: [],
    healthStatus: i % 2 ? "UP" : "UNKNOWN",
    mainlandAccessStatus: "ACCESSIBLE",
    published: true,
    featured: !!(i % 2),
    position: i,
    shortDescription: "简介",
    description: "测试",
    imagePaths: ["/site-images/chinese-cover.webp"],
    createdAt: "2026-01-01",
    healthCheckedAt: "2026-01-02T03:04:00Z",
    healthConsecutiveFailures: 0,
  }));
  let categoryOrder = null;
  const errors = [],
    orders = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e.message);
  });
  p.on("dialog", (d) => d.accept());
  let homeOrder = null;
  let rejectMove = false;
  let connection = { id: 1, slug: "example-0", name: "连接测试", url: "https://example.org",
    status: "ACCESSIBLE", manual: false, autoStatus: "ACCESSIBLE", autoHealthStatus: "UP", averageMs: 200, httpError: 403,
    probeSummary: "电信 Guilin HTTP 403 · 100 ms · 联通 Nanning HTTP 200 · 200 ms · 移动 Beijing HTTP 200 · 300 ms · 本站自动探测（Cloudflare）HTTP 200" };
  await p.route("**/*", (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname,
      method = req.method();
    if (!path.startsWith("/api/")) {
      const file = ".edge-static" + (path === "/admin" ? "/admin.html" : path);
      return existsSync(file) ? route.fulfill({ path: file }) : route.abort();
    }
    let data = {};
    const site = sites.find((s) => path.split("/")[4] === String(s.id));
    if (path.startsWith("/api/admin/analytics")) return route.fulfill({ status: 503, json: { ok: false } });
    if (path.endsWith("/status")) data = { authenticated: true };
    else if (path.endsWith("/dashboard"))
      data = { home: { manual: homeOrder !== null, total: sites.length }, categories, sites, tagGroups: [], settings: { siteName: "恩典导航" } };
    else if (path === "/api/admin/categories/home") {
      if (method === "PATCH" && rejectMove) return route.fulfill({ status: 409, json: { ok: false, error: { message: "保存失败" } } });
      if (method === "PATCH") homeOrder = req.postDataJSON().siteIds;
      data = { manual: homeOrder !== null, siteIds: homeOrder ?? sites.map(site => site.id), timings: {} };
    }
    else if (path === "/api/admin/categories/2") {
      if (method === "PATCH") categoryOrder = req.postDataJSON().siteIds;
      const ids = sites.filter(site => site.categories.some(c => c.id === 2)).map(site => site.id);
      data = { manual: categoryOrder !== null, siteIds: categoryOrder ?? ids, timings: { 2: { averageMs: 200, httpError: 403 } } };
    }
    else if (path === "/api/admin/mainland-access") {
      const query = new URL(req.url()).searchParams;
      data = { page: 1, nextAfter: null, items: query.has("q") ? [] : [connection] };
    } else if (path === "/api/admin/mainland-access/1") {
      const { status, healthStatus } = req.postDataJSON();
      connection = { ...connection, ...(status ? { status: status === "AUTO" ? connection.autoStatus : status, manual: status !== "AUTO" } :
        { manualHealthStatus: healthStatus === "AUTO" ? null : healthStatus }) };
      data = connection;
    }
    else if (["/api/admin/comments", "/api/admin/suggestions"].includes(path)) data = { items: [], page: 1, nextCursor: null };
    else if (path.endsWith("/upload")) data = { path: "/api/uploads/english-cover.webp" };
    else if (path.endsWith("/reorder")) orders.push(req.postDataJSON().groups);
    else if (path.endsWith("/check"))
      data = {
        success: true,
        healthStatus: "UP",
        healthCheckedAt: new Date().toISOString(),
        healthConsecutiveFailures: 0,
      };
    else if (method === "PUT") Object.assign(site, req.postDataJSON());
    else if (method === "POST" && path.endsWith("/sites"))
      sites.push({ ...sites[0], ...req.postDataJSON(), id: 80, createdAt: "2026-02-01" });
    else if (method === "DELETE" && req.url().includes("permanent")) sites.splice(sites.indexOf(site), 1);
    else if (method === "DELETE") site.deletedAt = "2026-02-01";
    else if (method === "PATCH") site.deletedAt = null;
    return route.fulfill({ json: { ok: true, data } });
  });
  await p.goto("https://admin.test/admin");
  const rows = p.locator(".ledger-scroll tbody tr"),
    btn = (name) => p.getByRole("button", { name, exact: true }).first().click();
  await btn("网站管理");
  await rows.first().waitFor();
  assert.equal(await rows.count(), 20);
  assert.equal(await rows.first().locator("strong").innerText(), "圣经资源 46");
  async function capture(name) {
    if (process.env.TABLE_PREVIEW) await p.screenshot({ path: "data/hk/" + name + ".png" });
  }
  await btn("分类排序");
  await p.locator(".home-order").getByText("自动排序 · 47 个已发布网站").waitFor();
  for (const width of [390, 1229]) {
    await p.setViewportSize({ width, height: 900 });
    for (const part of [".row-color", ".row-copy strong", ".category-order-open"]) {
      const positions = await p.locator(".category-manager " + part).evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left));
      assert.equal(new Set(positions).size, 1, part + " not aligned at " + width);
    }
    await capture("category-align-" + width);
  }
  await btn("首页的网站排序");
  await btn("下移 圣经资源 0");
  await btn("返回分类");
  assert.deepEqual(homeOrder.slice(0, 2), [2, 1]);
  assert.equal(categoryOrder, null);
  await p.locator(".home-order").getByText(/手动排序/).waitFor();
  await btn("首页的网站排序");
  const position = n => p.getByLabel(`圣经资源 ${n}的序号`, { exact: true });
  const ordered = p.locator(".category-sites .sortable-admin-row");
  const oldHome = [...homeOrder];
  for (const value of ["", "0", "48", "1.5", "1e1"]) {
    await position(0).fill(value);
    await position(0).blur();
    assert.equal(await position(0).inputValue(), "2");
  }
  await position(0).fill("30");
  await position(0).press("Escape");
  assert.equal(await position(0).inputValue(), "2");
  assert.deepEqual(homeOrder, oldHome);
  rejectMove = true;
  await position(0).fill("47");
  await position(0).press("Enter");
  await p.getByText("保存失败", { exact: true }).waitFor();
  assert.equal(await position(0).inputValue(), "2");
  assert.deepEqual(homeOrder, oldHome);
  rejectMove = false;
  await position(0).fill("47");
  await position(0).press("Enter");
  await ordered.last().getByText("圣经资源 0", { exact: true }).waitFor();
  await p.waitForFunction(() => {
    const row = document.querySelector(".category-sites .sortable-admin-row:last-child")?.getBoundingClientRect();
    return row && row.top >= 0 && row.bottom <= innerHeight + 1;
  });
  assert.deepEqual(homeOrder, [2, ...oldHome.slice(2), 1]);
  assert.equal(await position(0).inputValue(), "47");
  assert.equal(await position(2).inputValue(), "2");
  await position(0).fill("1");
  await position(0).blur();
  await ordered.first().getByText("圣经资源 0", { exact: true }).waitFor();
  assert.deepEqual(homeOrder, sites.map(s => s.id));
  assert.equal(categoryOrder, null);
  await capture("order-desktop");
  await btn("恢复自动排序");
  await p.getByText(/自动排序 · 当前/).waitFor();
  assert.equal(homeOrder, null);
  await btn("返回分类");
  await btn("APP与软件的网站排序");
  await ordered.first().waitFor();
  assert.equal(await ordered.count(), 23);
  await ordered.first().locator(".mainland-latency").filter({ hasText: "200 ms" }).waitFor();
  await ordered.nth(1).getByText("—", { exact: true }).waitFor();
  await btn("下移 圣经资源 1");
  await btn("返回分类");
  assert.deepEqual(categoryOrder.slice(0, 2), [4, 2]);
  await btn("APP与软件的网站排序");
  await ordered.first().getByText("圣经资源 3").waitFor();
  const categoryHandles = ordered.locator(".drag-handle");
  await categoryHandles.first().dragTo(categoryHandles.nth(2), { steps: 12 });
  await ordered.first().getByText("圣经资源 1").waitFor();
  assert.deepEqual(categoryOrder.slice(0, 3), [2, 6, 4]);
  await p.setViewportSize({ width: 390, height: 844 });
  await position(5).fill("1");
  await position(5).press("Enter");
  await ordered.first().getByText("圣经资源 5", { exact: true }).waitFor();
  assert.deepEqual(categoryOrder.slice(0, 3), [6, 2, 4]);
  assert.equal(homeOrder, null);
  await capture("order-mobile");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await btn("恢复自动排序");
  await p.getByText(/自动排序 · 当前/).waitFor();
  assert.equal(categoryOrder, null);
  assert.equal(orders.length, 0);
  await btn("返回分类");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await p.setViewportSize({ width: 1229, height: 900 });
  await btn("网站管理");
  await rows.first().waitFor();
  await capture("ledger");
  const grip = p.getByRole("separator", { name: "网站名称列宽" });
  assert.equal(await p.getByRole("separator").count(), 8);
  const width = async () => Math.round((await rows.first().locator("td").first().boundingBox()).width);
  const original = await width();
  for (const delta of [-42, 90]) {
    const box = await grip.boundingBox();
    const before = await width();
    await p.mouse.move(box.x + 4, box.y + 15);
    await p.mouse.down();
    await p.mouse.move(box.x + 4 + delta, box.y + 15, { steps: 5 });
    await p.mouse.up();
    assert.equal(await width(), before + delta);
  }
  await p.reload();
  await btn("网站管理");
  await rows.first().waitFor();
  assert.equal(await width(), original + 48);
  await grip.dblclick();
  assert.equal(await width(), original);
  await grip.press("ArrowRight");
  await btn("恢复默认列宽");
  assert.equal(await width(), original);
  await p.setViewportSize({width:1550,height:900});
  for (const handle of await p.getByRole("separator").all()) {
    const cell=handle.locator("..");
    const start=(await cell.boundingBox()).width;
    await handle.press((await handle.getAttribute("aria-label"))==="操作列宽"?"ArrowLeft":"ArrowRight");
    assert(Math.abs((await cell.boundingBox()).width-start-8)<1);
    await btn("恢复默认列宽");
  }
  await p.setViewportSize({width:1229,height:900});
  await p.getByLabel("搜索网站").fill("ENGLish 45");
  await p.getByLabel("全部分类").selectOption("2");
  await p.getByLabel("编辑推荐").selectOption("true");
  assert.equal(await rows.count(), 1);
  await btn("重置");
  await btn("推荐");
  assert.equal(await rows.first().locator("strong").innerText(), "圣经资源 45");
  await btn("重置");
  await btn("最后一页");
  assert.equal(await rows.count(), 7);
  await btn("第一页");
  await btn("下一页");
  await p.locator(".ledger-scroll").evaluate((el) => (el.scrollTop = 150));
  await rows.nth(4).getByText("编辑").click();
  await p.getByLabel("中文名称 *").fill("更新后的名称");
  await p.getByLabel("英文官方网址").fill("https://example.org/en");
  await btn("英文版（0）");
  await p.locator(".resource-image-editor input[type=file]").setInputFiles({
    name: "english.webp", mimeType: "image/webp", buffer: Buffer.from("mock"),
  });
  await p.getByRole("button", { name: "英文版（1）" }).waitFor();
  await btn("中文版（1）");
  assert.equal(await p.locator(".resource-image-item img").getAttribute("src"), "/site-images/chinese-cover.webp");
  await btn("保存网站");
  await p.getByText("更新后的名称").waitFor();
  const editing = sites.find((site) => site.nameZh === "更新后的名称");
  assert.deepEqual(editing.imagePathsEn, ["/api/uploads/english-cover.webp"]);
  assert.equal(editing.urlEn, "https://example.org/en");
  assert.equal(await p.locator(".ledger-scroll").evaluate((el) => el.scrollTop), 150);
  await btn("探测");
  await rows.first().getByText("在线", { exact: true }).waitFor();
  await btn("排序管理");
  assert.equal(await p.locator(".admin-site-row").count(), 47);
  await btn("下移 圣经资源 0");
  await p.waitForFunction(() => document.body.textContent.includes("网站顺序已保存"));
  assert.equal(orders[0][0].siteIds[0], 2);
  await p.locator("[data-move-site]").first().selectOption("2");
  await p.locator(".site-column-list").last().locator("article").waitFor();
  assert.equal(orders[1].length, 2);
  const handles = p.locator(".site-column-list").first().locator(".drag-handle");
  await handles.first().dragTo(handles.nth(2), { steps: 12 });
  await p.waitForTimeout(300);
  assert.equal(orders.length, 3);
  await btn("返回列表");
  await p.getByText("更新后的名称").waitFor();
  await btn("更多");
  await btn("移入回收站");
  await p.getByRole("button", { name: /回收站 1/ }).click();
  await btn("恢复");
  await p.getByRole("button", { name: /全部网站 47/ }).click();
  await btn("更多");
  await btn("移入回收站");
  await p.getByRole("button", { name: /回收站 1/ }).click();
  await btn("永久删除");
  await p.getByText("没有符合条件的网站").waitFor();
  await p.getByRole("button", { name: /全部网站 46/ }).click();
  await btn("新增网站");
  for (const [field, value] of [
    ["中文名称 *", "测试新站"],
    ["官方网址 *", "https://example.org"],
    ["一句话简介 *", "简介"],
    ["详细介绍 *", "介绍"],
  ])
    await p.getByLabel(field).fill(value);
  await btn("保存网站");
  await p.getByText("测试新站").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await capture("mobile-ledger");
  await btn("新增网站");
  await btn("英文版（0）");
  assert(await p.locator(".form-scroll").evaluate((el) => el.scrollWidth <= el.clientWidth));
  await btn("取消");
  await btn("筛选");
  await p.getByLabel("排序方式").selectOption("name:asc");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await p.getByLabel("每页条数").selectOption("50");
  assert.equal(await rows.count(), 47);
  await btn("连接状态");
  const table = p.getByRole("table", { name: "网站连接状态" });
  await table.getByText("连接测试").waitFor();
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await table.locator(".mainland-latency").filter({ hasText: "200 ms" }).waitFor();
  await table.getByText("含 HTTP 403").waitFor();
  const probeSummary = table.getByText(/电信 Guilin HTTP 403 · 100 ms.*300 ms · 本站自动探测HTTP 200/);
  assert.equal(await probeSummary.isVisible(), false);
  await table.getByText("探测详情").click();
  await probeSummary.waitFor();
  await table.getByLabel("连接测试的网站在线状态").selectOption("DOWN");
  await btn("保存在线状态");
  await table.getByText("不可用 · 人工").waitFor();
  await table.getByLabel("连接测试的大陆直连状态").selectOption("INACCESSIBLE");
  await btn("保存大陆直连状态");
  await table.getByText(/不可直连 · 人工/).waitFor();
  await table.getByLabel("连接测试的大陆直连状态").selectOption("AUTO");
  await btn("保存大陆直连状态");
  await table.getByText(/可直连 · 自动/).waitFor();
  await p.getByLabel("按网站名称或网址搜索").fill("missing");
  await btn("搜索");
  await p.getByText("没有找到符合条件的网站。").waitFor();
  await btn("内容审核");
  await p.getByText("暂无待审核留言。").waitFor();
  await btn("已公开");
  await p.getByText("暂无已公开留言。").waitFor();
  await btn("投稿审核");
  await p.getByText("暂无待审核投稿。").waitFor();
  await btn("已采纳");
  await p.getByText("暂无已采纳投稿。").waitFor();
  await btn("留言审核");
  await p.getByText("暂无待审核留言。").waitFor();
  assert.deepEqual(errors, []);
  console.log("Admin table checks passed");
} finally {
  await browser.close();
}
