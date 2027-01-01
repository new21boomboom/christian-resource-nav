import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { catalogReturn, localePath, switchLanguageHref } from "@/lib/i18n/locales";
import { publicText } from "@/lib/i18n/messages";
import { getPublicSiteJson, listSiteCards } from "@/lib/repositories/catalog";
import { formatStatusTime } from "@/lib/site-status";
import { homeSiteListParams, parseSiteListParams } from "@/lib/site-list-params";

const db = new DatabaseSync(":memory:");
const globals = globalThis as typeof globalThis & { __christianNavDb?: DatabaseSync };
const original = globals.__christianNavDb;
beforeAll(() => {
  const migrations = new URL("../db/migrations/", import.meta.url);
  for (const file of readdirSync(migrations).filter((name) => name.endsWith(".sql")).sort()) {
    db.exec(readFileSync(new URL(file, migrations), "utf8"));
  }
  db.exec(`INSERT INTO categories (id, name, icon, color) VALUES (1, '媒体与社区', 'Radio', '#001'), (2, '关闭的分类', 'Radio', '#001'), (3, '开放的分类', 'Radio', '#001');
    UPDATE categories SET enabled = 0 WHERE id = 2;
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, published) VALUES
    (1, 'food', '约瑟粮仓', 'https://example.com/', '中文资源', '中文正文', 1, 1),
    (2, 'fallback', '原文', 'https://example.com/', '原文简介', '原文正文', 1, 1),
    (3, 'unpublished', '隐藏', 'https://example.com/', '隐藏', '隐藏', 1, 0),
    (4, 'disabled-category', '关闭的资源', 'https://example.com/', '隐藏', '隐藏', 2, 1),
    (5, 'cross-listed', '跨分类资源', 'https://example.com/', '跨分类', '跨分类', 2, 1);
    INSERT INTO site_extra_categories (site_id, category_id) VALUES (5, 3);
    INSERT INTO site_translations VALUES ('food', 'en', 'Joseph Storehouses', 'Chinese resources', 'English description'),
    ('food', 'zh-Hant', '約瑟糧倉', '中文資源', '中文正文'),
    ('unpublished', 'en', 'Hidden', 'Hidden', 'Hidden');`);
  globals.__christianNavDb = db;
});
afterAll(() => { globals.__christianNavDb = original; db.close(); });

it("preserves query and return filters across language routes without accepting external return URLs", () => {
  const home = switchLanguageHref(new URL("https://aifamily.sbs/?category=5&tags=1%2C12&q=Logos&sort=name#results"), "en");
  expect(home).toBe("/en?category=5&tags=1%2C12&q=Logos&sort=name#results");
  const detail = switchLanguageHref(new URL("https://aifamily.sbs/en/sites/food?from=%2Fen%3Fcategory%3D6"), "zh-Hant");
  expect(detail).toBe("/zh-hant/sites/food?from=%2Fzh-hant%3Fcategory%3D6");
  expect(localePath("/en/about", "zh-Hans")).toBe("/about");
  expect(catalogReturn("//example.com?category=2", "en")).toBe("/en");
  expect(catalogReturn("/about?category=2", "en")).toBe("/en");
});

it("uses a separate request key for translations without changing tag or status filters", () => {
  const params = homeSiteListParams(new URLSearchParams("category=6&tags=1,12&mainlandAccess=ACCESSIBLE"), "zh-Hant");
  expect(parseSiteListParams(params)).toMatchObject({ locale: "zh-Hant", categoryId: 6, tagIds: [1, 12], mainlandAccess: "ACCESSIBLE" });
  expect(parseSiteListParams(new URLSearchParams("lang=ar")).locale).toBeUndefined();
  expect(publicText("en")("中文")).toBe("Chinese");
});

it("searches both the current translation and the original and keeps default API fields unchanged", async () => {
  for (const query of ["Joseph Storehouses", "约瑟粮仓", "English description"]) {
    const { items } = await listSiteCards({ locale: "en", query, categoryId: 1 });
    expect(items).toMatchObject([{ displayName: "Joseph Storehouses", nameZh: "约瑟粮仓", shortDescription: "Chinese resources" }]);
    expect(items[0]).not.toHaveProperty("description");
  }
  expect(JSON.parse((await getPublicSiteJson("food", "zh-Hant"))!)).toMatchObject({ displayName: "約瑟糧倉", shortDescription: "中文資源" });
  expect(JSON.parse((await getPublicSiteJson("food"))!)).not.toHaveProperty("displayName");
  expect(JSON.parse((await getPublicSiteJson("fallback", "en"))!)).toMatchObject({ displayName: "原文", shortDescription: "原文简介" });
  expect(await getPublicSiteJson("unpublished", "en")).toBeUndefined();
  expect((await listSiteCards({ locale: "en", query: "Hidden" })).items).toEqual([]);
});

it("only returns translated resources with a visible category, including cross-listed resources", async () => {
  expect(await getPublicSiteJson("disabled-category", "en")).toBeUndefined();
  expect(await getPublicSiteJson("cross-listed", "en")).toBeDefined();
  const { items } = await listSiteCards({ locale: "zh-Hant" });
  expect(items.map(({ slug }) => slug)).toContain("cross-listed");
  expect(items.map(({ slug }) => slug)).not.toContain("disabled-category");
});

it("renders deterministic status timestamps before hydration", () => {
  const date = "2026-12-04T16:44:00Z";
  expect(formatStatusTime(date, false, "Asia/Shanghai", "zh-Hant")).toBe("2026/12/05 00:44");
  expect(formatStatusTime(date, true, "Asia/Shanghai", "en")).toBe("12/05, 00:44");
});

it("shows only the last valid mainland probe per Beijing day for the last 30 days", async () => {
  const midnight = Date.parse("2027-01-01T00:00:00+08:00");
  const day = 86400000;
  const today = Math.floor((midnight + 8 * 3600000) / day);
  const clock = vi.spyOn(Date, "now").mockReturnValue(midnight + 1000);
  const add = db.prepare("INSERT INTO mainland_history VALUES (1, ?, ?, ?, ?, ?, ?, ?)");
  try {
    add.run(midnight - 29 * day - 1, 200, 200, 200, 100, 100, 102);
    add.run(midnight - 29 * day, 0, 0, 0, null, null, null);
    add.run(midnight - 2 * day, 200, 200, 200, 200, null, 300);
    add.run(midnight - 1, 200, 301, 403, 1171, 1309, 995);
    add.run(midnight, 200, 200, 200, 100, 200, 300);
    add.run(midnight + 1, 403, 0, 403, 150, null, 160);
    add.run(midnight + 2000, 200, 200, 200, 0, 0, 0);
    for (const locale of [undefined, "en", "zh-Hant"] as const) {
      expect(JSON.parse((await getPublicSiteJson("food", locale))!).mainlandHistory).toEqual({ today, days: {
        [today - 29]: "INACCESSIBLE", [today - 2]: "ACCESSIBLE", [today - 1]: "ACCESSIBLE", [today]: "PARTIAL",
      }, averageMs: { [today - 1]: 1158 } });
    }
    db.exec("DELETE FROM mainland_history WHERE site_id = 1 AND checked_at >= " + midnight);
    expect(JSON.parse((await getPublicSiteJson("food"))!).mainlandHistory).toEqual({ today, days: {
      [today - 30]: "ACCESSIBLE", [today - 29]: "INACCESSIBLE", [today - 2]: "ACCESSIBLE", [today - 1]: "ACCESSIBLE",
    }, averageMs: { [today - 30]: 101, [today - 1]: 1158 } });
    expect(JSON.parse((await getPublicSiteJson("fallback"))!).mainlandHistory.days).toEqual({});
    expect((await listSiteCards()).items[0]).not.toHaveProperty("mainlandHistory");
  } finally {
    clock.mockRestore();
    db.exec("DELETE FROM mainland_history WHERE site_id = 1");
  }
});
