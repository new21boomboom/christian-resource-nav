import { expect, test } from "@playwright/test";

test("公开导航、移动筛选和管理后台完整流程", async ({ page, request }) => {
  const unauthorized = await request.get("/api/admin/dashboard");
  expect(unauthorized.status()).toBe(401);
  expect((await request.post("/api/admin/sites/1/check")).status()).toBe(401);

  await page.goto("/");
  await expect(page.getByRole("search").getByRole("textbox", { name: "搜索资源" })).toBeVisible();
  await expect(page.locator(".hero-section")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /赞美诗歌/ })).toBeVisible();
  await expect(page.getByText("编辑推荐")).toBeVisible();
  expect(await page.locator(".site-card").count()).toBeGreaterThanOrEqual(20);
  await expect(page.locator(".site-card .health-indicator[data-health=UNKNOWN]").first()).toHaveText("尚未探测");
  await expect(page.locator(".site-card .mainland-access-label").first()).toHaveText("大陆未测试");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
  await page.getByRole("button", { name: /筛选/ }).click();
  await expect(page.locator(".filter-drawer").getByText("筛选资源")).toBeVisible();
  await page.locator(".filter-drawer").getByRole("button", { name: "中文" }).click();
  await expect(page).toHaveURL(/tags=/);
  const filteredUrl = page.url();
  await page.locator(".filter-drawer .drawer-backdrop").click({ position: { x: 5, y: 5 } });
  await page.locator(".site-list-section .site-card").first().click();
  await expect(page).toHaveURL(/\/sites\//);
  await expect(page.getByRole("heading", { name: "资源介绍" })).toBeVisible();
  await expect(page.getByText("网站在线状态", { exact: true })).toBeVisible();
  await expect(page.getByText("大陆能否访问", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "返回导航" }).click();
  await expect(page).toHaveURL(filteredUrl);

  const missingSite = await request.get("/api/v1/sites/not-a-real-resource");
  expect(missingSite.status()).toBe(404);

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/setup/);
  await page.getByLabel("用户名").fill("admin");
  await page.getByLabel("密码", { exact: true }).fill("local-admin-2026");
  await page.getByLabel("再次输入密码").fill("local-admin-2026");
  await page.getByRole("button", { name: "创建并进入后台" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "网站管理" })).toBeVisible();

  await page.getByRole("button", { name: "新增网站" }).click();
  await page.getByLabel("中文名称 *").fill("验收测试资源");
  await page.getByLabel("英文或原文名称").fill("Acceptance Resource");
  await page.getByLabel("官方网址 *").fill("https://example.com/");
  await page.getByLabel("一句话简介 *").fill("用于端到端验收的测试网站。 ");
  await page.getByLabel("详细介绍 *").fill("这条记录验证管理员能够新增网站，并通过公开 API 读取。 ");
  await page.getByRole("checkbox", { name: "APP与软件" }).check();
  await page.getByLabel("Google Play 链接").fill("https://play.google.com/store/apps/details?id=com.bible.kids");
  await page.getByLabel("App Store 链接").fill("https://apps.apple.com/us/app/id668692393");
  await page.getByRole("button", { name: "保存网站" }).click();
  await expect(page.getByText("验收测试资源")).toBeVisible();
  const categoryData = (await (await request.get("/api/v1/categories")).json());
  const apps = categoryData.data.find((category: { name: string }) => category.name === "APP与软件");
  const appResults = (await (await request.get(`/api/v1/sites?category=${apps.id}&q=验收测试资源`)).json()).data;
  const allResults = (await (await request.get("/api/v1/sites?q=验收测试资源")).json()).data;
  expect(appResults).toHaveLength(1);
  expect(allResults).toHaveLength(1);
  expect(appResults[0].id).toBe(allResults[0].id);
  expect(appResults[0].categories).toHaveLength(2);
  const detail = await page.context().newPage();
  await detail.goto(`/sites/${appResults[0].slug}`);
  await expect(detail.getByRole("link", { name: "Google Play" })).toHaveAttribute("href", /play\.google\.com/);
  await expect(detail.getByRole("link", { name: "App Store" })).toHaveAttribute("href", /apps\.apple\.com/);
  await detail.close();

  const createdRow = page.locator(".admin-site-row").filter({ hasText: "验收测试资源" });
  await createdRow.getByTitle("编辑").click();
  await expect(page.getByLabel("访问状态", { exact: true })).toHaveCount(0);
  await page.getByLabel("大陆能否访问").selectOption("ACCESSIBLE");
  await page.getByLabel("大陆访问说明").fill("端到端测试已人工确认。 ");
  await page.locator(".tag-checkbox").filter({ hasText: "中文" }).click();
  await page.getByLabel("公开发布").uncheck();
  await page.getByRole("button", { name: "保存网站" }).click();
  await expect(page.locator(".admin-site-row").filter({ hasText: "验收测试资源" })).toContainText("未发布");

  const publicSites = await request.get("/api/v1/sites?q=验收测试资源&pageSize=100");
  expect(publicSites.ok()).toBe(true);
  expect((await publicSites.json()).data).toHaveLength(0);

  const adminRequest = page.context().request;
  const dashboardResponse = await adminRequest.get("/api/admin/dashboard");
  expect(dashboardResponse.ok()).toBe(true);
  const dashboard = (await dashboardResponse.json()).data;
  const editedSite = dashboard.sites.find((site: { nameZh: string }) => site.nameZh === "验收测试资源");
  expect(editedSite.availabilityStatus).toBe("DIRECT");
  expect(editedSite.mainlandAccessStatus).toBe("ACCESSIBLE");

  await page.route(`**/api/admin/sites/${editedSite.id}/check`, async (route) => {
    const checkedAt = new Date().toISOString();
    await route.fulfill({ json: { ok: true, data: { success: true, healthStatus: "UP", healthCheckedAt: checkedAt, healthLastSuccessAt: checkedAt, healthConsecutiveFailures: 0, httpStatus: 200, durationMs: 16 } } });
  });
  await createdRow.getByRole("button", { name: "手动探测" }).click();
  await expect(createdRow.locator(".health-indicator[data-health=UP] time")).toBeVisible();
  await expect(page.getByText(/探测成功.*已更新为可用/)).toBeVisible();
  expect(editedSite.tags.some((tag: { name: string }) => tag.name === "中文")).toBe(true);

  const usedCategory = dashboard.categories.find((category: { siteCount?: number }) => (category.siteCount || 0) > 0);
  const protectedDelete = await adminRequest.delete(`/api/admin/categories/${usedCategory.id}`, {
    headers: { Origin: "http://127.0.0.1:3127" },
  });
  expect(protectedDelete.status()).toBe(409);

  const destinationColumn = page.locator(".site-board-column").nth(1);
  const destinationSite = destinationColumn.locator(".admin-site-row").first();
  const dragHandle = page.locator(".admin-site-row").filter({ hasText: "验收测试资源" }).getByRole("button", { name: "拖动网站" });
  const [sourceBox, targetBox] = await Promise.all([dragHandle.boundingBox(), destinationSite.boundingBox()]);
  expect(sourceBox).not.toBeNull();
  expect(targetBox).not.toBeNull();
  await page.mouse.move(sourceBox!.x + sourceBox!.width / 2, sourceBox!.y + sourceBox!.height / 2);
  await page.mouse.down();
  await page.mouse.move(sourceBox!.x + sourceBox!.width / 2 + 12, sourceBox!.y + sourceBox!.height / 2, { steps: 4 });
  await page.mouse.move(targetBox!.x + targetBox!.width / 2, targetBox!.y + targetBox!.height / 2, { steps: 20 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect(page.getByText("网站顺序已保存")).toBeVisible();
  await expect(destinationColumn).toContainText("验收测试资源");
  await page.reload();
  await expect(page.locator(".site-board-column").nth(1)).toContainText("验收测试资源");
});
