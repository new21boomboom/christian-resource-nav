import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test, type APIRequestContext } from "@playwright/test";
import type { CommentChallenge } from "../src/lib/comment-types";

async function solve({ token }: CommentChallenge) {
  const secret = (await readFile("data/e2e/session-secret", "utf8")).trim();
  const [nonce] = token.split(".");
  const digest = createHmac("sha256", secret).update(`comments:captcha-answer:${nonce}`).digest();
  return String(digest.readUInt32BE() % 1_000_000).padStart(6, "0");
}

async function draft(request: APIRequestContext, endpoint: string, body: string) {
  const response = await request.get(`${endpoint}/challenge`);
  expect(response.ok()).toBe(true);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const { data } = (await response.json()) as { data: CommentChallenge };
  expect(data.image).toMatch(/^data:image\/png;base64,iVBOR/);
  return { name: "E2E test visitor", body, challengeToken: data.token, challengeAnswer: await solve(data) };
}

test("访客通过验证码留言，后台审核与撤下，跨资源并发限流", async ({ page, request }) => {
  test.setTimeout(90_000);
  const catalog = await request.get("/api/v1/sites?pageSize=4");
  const [first, second] = (await catalog.json()).data as Array<{ slug: string }>;
  const endpoint = `/api/v1/sites/${first.slug}/comments`;
  const secondEndpoint = `/api/v1/sites/${second.slug}/comments`;
  expect((await request.get("/api/admin/comments")).status()).toBe(401);
  expect((await request.patch("/api/admin/comments/1", { data: { action: "approve" } })).status()).toBe(401);
  expect((await request.get("/api/v1/sites/no-such-resource/comments")).status()).toBe(404);
  const unsafeOrigin = await request.post(endpoint, { headers: { origin: "https://other.invalid" }, data: {} });
  expect(unsafeOrigin.status()).toBe(403);
  const initial = await request.get(endpoint);
  expect(initial.headers()["cache-control"]).toContain("no-store");
  expect((await initial.json()).data.items).toEqual([]);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/sites/${first.slug}`);
  const section = page.getByRole("region", { name: "留言" });
  await expect(section).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await page.locator(".status-card").evaluate((status) => !!(status.compareDocumentPosition(document.querySelector(".site-comments")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  const challengeResponse = page.waitForResponse((response) => response.url().endsWith(`${endpoint}/challenge`) && response.ok());
  const text = "<strong>仅用于验收的留言</strong>";
  await section.getByLabel("名字").fill("测试访客");
  await section.getByRole("textbox", { name: "留言", exact: true }).fill(text);
  const answer = await solve((await (await challengeResponse).json()).data);
  await expect(section.getByAltText("六位数字验证码")).toBeVisible();
  await section.getByLabel("人机验证").fill(answer === "111111" ? "222222" : "111111");
  const renewed = page.waitForResponse((response) => response.url().endsWith(`${endpoint}/challenge`) && response.ok());
  await section.getByRole("button", { name: "提交留言" }).click();
  await expect(section.getByRole("alert")).toContainText("验证码错误");
  await expect(section.getByLabel("名字")).toHaveValue("测试访客");
  await expect(section.getByRole("textbox", { name: "留言", exact: true })).toHaveValue(text);
  await section.getByLabel("人机验证").fill(await solve((await (await renewed).json()).data));
  await section.getByRole("button", { name: "提交留言" }).click();
  await expect(section.getByText("留言已提交，审核通过后会在这里显示")).toBeVisible();
  await expect(section.getByText(text, { exact: true })).toHaveCount(0);

  const spam = await draft(request, endpoint, "机器人诱捕测试");
  expect((await request.post(endpoint, { data: { ...spam, contactWebsite: "filled" } })).status()).toBe(400);
  const repeated = await draft(request, secondEndpoint, text);
  expect((await request.post(secondEndpoint, { data: repeated })).status()).toBe(409);
  const attempts = await Promise.all(Array.from({ length: 4 }, (_, index) => draft(request, index % 2 ? endpoint : secondEndpoint, `并发留言 ${index}`)));
  const responses = await Promise.all(attempts.map((data, index) => request.post(index % 2 ? endpoint : secondEndpoint, {
    data,
    headers: { "cf-connecting-ip": `203.0.113.${index + 1}`, "x-forwarded-for": `203.0.113.${index + 1}`, "x-aifamily-visitor-ip": `203.0.113.${index + 1}` },
  })));
  expect(responses.map((item) => item.status()).sort()).toEqual([201, 201, 429, 429]);
  for (const item of responses.filter((item) => item.status() === 429)) {
    expect(Number(item.headers()["retry-after"])).toBeGreaterThan(0);
    expect((await item.json()).error.code).toBe("COMMENT_RATE_LIMIT");
  }

  const admin = await page.context().newPage();
  await admin.setViewportSize({ width: 1440, height: 1000 });
  const authenticated = admin.context().request;
  const account = { username: "admin", password: "local-admin-2026" };
  const authState = (await (await authenticated.get("/api/admin/auth/status")).json()).data;
  const auth = authState.initialized ? "login" : "setup";
  expect((await authenticated.post(`/api/admin/auth/${auth}`, { data: account })).ok()).toBe(true);
  await admin.goto("/admin");
  await admin.getByRole("button", { name: "留言审核" }).click();
  const reviewRow = admin.locator(".comment-review-list li").filter({ hasText: text });
  await expect(reviewRow).toContainText("测试访客");
  await reviewRow.getByRole("button", { name: "通过" }).click();
  await expect(admin.getByText("留言已公开")).toBeVisible();
  await page.reload();
  const publicText = section.getByText(text, { exact: true });
  await expect(publicText).toBeVisible();
  await expect(publicText.locator("strong")).toHaveCount(0);
  await admin.getByRole("button", { name: "已公开" }).click();
  await reviewRow.getByRole("button", { name: "撤下" }).click();
  await expect(admin.getByText("留言已撤下")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload();
  await expect(section.getByText("还没有公开留言。")).toBeVisible();
  await expect(publicText).toHaveCount(0);
});
