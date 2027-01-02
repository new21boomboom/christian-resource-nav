import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/db";
import { createSite, getDashboard, getSiteTranslations, setCategorySiteOrder, reorderSites, updateSite } from "@/lib/repositories/admin";
import { exportData, importData } from "@/lib/backup";
import { siteInputSchema } from "@/lib/validation";
import { getCategorySiteOrder, getPublicSiteJson, getSiteBySlug, listAdminSites, listSiteCards, listSites } from "@/lib/repositories/catalog";
import type { SiteInput } from "@/lib/types";

const fixtureDir = mkdtempSync(join(tmpdir(), "nav-catalog-order-"));

beforeAll(() => {
  vi.stubEnv("DATA_DIR", fixtureDir);
  vi.stubEnv("DATABASE_PATH", join(fixtureDir, "navigation.db"));
  getDb().exec(`
    INSERT INTO categories (id, name, icon, color, position) VALUES
      (1, 'Earlier category', 'book', '#001', 0),
      (2, 'Selected category', 'book', '#001', 1);
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, position, featured, published) VALUES
      (1, 'secondary', 'A', 'https://example.com/secondary', 'summary', 'about', 1, 0, 1, 1),
      (2, 'first', 'B', 'https://example.com/first', 'summary', 'about', 2, 0, 0, 1),
      (3, 'featured', 'C', 'https://example.com/featured', 'summary', 'about', 2, 1, 1, 1),
      (4, 'draft', 'D', 'https://example.com/draft', 'summary', 'about', 2, 2, 0, 0),
      (5, 'second', 'E', 'https://example.com/second', 'summary', 'about', 2, 3, 0, 1),
      (6, 'secondary-plain', 'F', 'https://example.com/secondary-plain', 'summary', 'about', 1, 1, 0, 1);
    INSERT INTO site_extra_categories (site_id, category_id) VALUES (1, 2), (6, 2);
  `);
});

afterAll(() => {
  getDb().close();
  vi.unstubAllEnvs();
  rmSync(fixtureDir, { recursive: true, force: true });
});

describe("分类资源编辑排序", () => {
  it("近义词双向匹配，按名称和原词优先分页，不影响原排序", async () => {
    const db = getDb();
    const ids = async (query: string, page = 1) =>
      (await listSiteCards({ query, page, pageSize: 2 })).items.map(s => s.id);
    const original = db.prepare("SELECT name_zh, short_description, description, id FROM sites WHERE id BETWEEN 1 AND 6").all();
    try {
      db.exec(`UPDATE sites SET name_zh = '儿童广播' WHERE id = 1;
        UPDATE sites SET name_zh = '儿童电台' WHERE id = 2;
        UPDATE sites SET short_description = '广播' WHERE id = 3;
        UPDATE sites SET name_zh = '电台' WHERE id = 4;
        UPDATE sites SET description = '电台' WHERE id = 5;
        UPDATE sites SET name_zh = '少儿圣诗 (CFM)' WHERE id = 6;`);
      expect(await ids("电台")).toEqual([2, 1]);
      expect(await ids("电台", 2)).toEqual([5, 3]);
      expect(await ids("广播")).toEqual([1, 2]);
      expect((await listSites({ query: "電台", locale: "zh-Hant" })).total).toBe(4);
      expect((await listSites({ query: "Radio", locale: "en" })).total).toBe(4);
      expect(await ids("兒童 電臺")).toHaveLength(2);
      expect((await listSites({ query: "FM" })).total).toBe(4);
      expect(await ids("儿童诗歌")).toEqual([6]);
      expect(await ids("儿童电台")).toEqual([2, 1]);
      expect(await ids("教会史")).toEqual([]);
      expect(await ids("%")).toEqual([]);
    } finally {
      const restore = db.prepare("UPDATE sites SET name_zh=?, short_description=?, description=? WHERE id=?");
      for (const row of original) restore.run(row.name_zh, row.short_description, row.description, row.id);
    }
  });

  it("编辑独立译文，改名和旧版编辑请求保留其他语言，备份可恢复译文", async () => {
    const base = { slug: "copy-test", nameZh: "测试名称", shortDescription: "简介", description: "详情",
      categoryId: 1, tagIds: [], url: "https://example.org" };
    const en = { displayName: "Name", shortDescription: "Summary", description: "Details" };
    const hant = { displayName: "測試名稱", shortDescription: "簡介", description: "詳情" };
    expect(siteInputSchema.safeParse({ ...base, translations: { en: { ...en, description: " " } } }).success).toBe(false);
    expect(siteInputSchema.safeParse({ ...base, translations: { fr: en } }).success).toBe(false);
    const site = await createSite(siteInputSchema.parse({ ...base, translations: { en, "zh-Hant": hant } }));
    const renamed = { ...base, slug: "copy-test-renamed" };
    const edited = { ...en, description: "Updated English copy" };
    try {
      await updateSite(site.id, siteInputSchema.parse({ ...renamed, translations: { en: edited } }));
      await updateSite(site.id, siteInputSchema.parse(renamed));
      const translations = { en: edited, "zh-Hant": hant };
      expect(await getSiteTranslations(site.id)).toEqual(translations);
      expect(JSON.parse((await getPublicSiteJson(renamed.slug, "en"))!)).toMatchObject(edited);
      expect(JSON.parse((await getPublicSiteJson(renamed.slug, "zh-Hant"))!)).toMatchObject(hant);
      expect(JSON.parse((await getPublicSiteJson(renamed.slug))!).description).toBe(base.description);
      getDb().prepare("INSERT INTO mainland_history VALUES (?, ?, 200, 206, 200, 100, 110, 120)").run(site.id, Date.now());
      const backup = await exportData();
      await importData({ ...backup, tables: { ...backup.tables, site_translations: undefined, mainland_history: undefined } });
      expect(getDb().prepare("SELECT * FROM mainland_history").all()).toEqual([]);
      expect(await getSiteTranslations(site.id)).toEqual(translations);
      getDb().prepare("DELETE FROM site_translations WHERE slug = ?").run(renamed.slug);
      await importData(backup);
      expect(getDb().prepare("SELECT * FROM mainland_history").all()).toMatchObject([{ site_id: site.id, mobile_ms: 120 }]);
      expect(await getSiteTranslations(site.id)).toEqual(translations);
    } finally {
      getDb().prepare("DELETE FROM site_translations WHERE slug IN (?, ?)").run(base.slug, renamed.slug);
      getDb().prepare("DELETE FROM sites WHERE id = ?").run(site.id);
    }
  });

  it("首页独立排序只含公开网站，三语分页、搜索、备份和恢复一致", async () => {
    const ids = async (options = {}) => (await listSiteCards(options)).items.map(s => s.id);
    const initial = await ids(), category = await ids({ categoryId: 2 }), names = await ids({ sort: "name" });
    const manual = [6, 5, 2, 1, 3];
    expect(await getCategorySiteOrder("home")).toMatchObject({ manual: false, siteIds: initial });
    try {
      const revision = () => getDb().prepare("SELECT revision FROM catalog_cache_revision WHERE id = 1").get()?.revision;
      const before = revision();
      await setCategorySiteOrder("home", manual);
      expect(revision()).not.toBe(before);
      expect((await getDashboard()).home).toEqual({ manual: true, total: 5 });
      expect(await ids({ categoryId: 2 })).toEqual(category);
      expect(await ids({ sort: "name" })).toEqual(names);
      expect(await ids({ query: "secondary" })).toEqual([6, 1]);
      for (const locale of [undefined, "en", "zh-Hant"]) {
        expect(await ids({ locale })).toEqual(manual);
        expect(await ids({ locale, page: 2, pageSize: 2 })).toEqual([2, 1]);
      }
      const backup = await exportData();
      await setCategorySiteOrder("home", null);
      await importData(backup);
      expect(await getCategorySiteOrder("home")).toMatchObject({ manual: true, siteIds: manual });
      for (const invalid of [[6, 5, 2, 1, 4], [6, 5, 2, 1, 1], [6]]) {
        await expect(setCategorySiteOrder("home", invalid)).rejects.toMatchObject({ status: 409 });
      }
      getDb().exec("UPDATE sites SET published = 1 WHERE id = 4");
      expect(await ids()).toEqual([...manual, 4]);
    } finally {
      getDb().exec("UPDATE sites SET published = 0 WHERE id = 4");
      await setCategorySiteOrder("home", null);
    }
    expect(await ids()).toEqual(initial);
  });

  it("分类手动顺序覆盖自动分组，跨分类独立，恢复后仍按原规则排列", async () => {
    const ids = async (categoryId?: number) => (await listSiteCards({ categoryId })).items.map(s => s.id);
    const home = await ids(), other = await ids(1), initial = await ids(2);
    const manual = [6, 5, 4, 2, 1, 3];
    try {
      await setCategorySiteOrder(2, manual);
      getDb().exec("UPDATE sites SET mainland_avg_ms = 126, mainland_http_error = 403 WHERE id = 6");
      expect(await getCategorySiteOrder(2)).toMatchObject({ manual: true, siteIds: manual,
        timings: { 6: { averageMs: 126, httpError: 403 }, 1: { averageMs: null, httpError: null } } });
      for (const locale of [undefined, "en", "zh-Hant"] as const) {
        const page = await listSiteCards({ categoryId: 2, categorySnapshot: true, locale });
        expect(page.items.map(s => s.id)).toEqual([6, 5, 2, 1, 3]);
      }
      expect(await ids()).toEqual(home);
      expect(await ids(1)).toEqual(other);
      const db = getDb();
      db.exec("INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, position, featured, published) VALUES (99, 'late', 'Late', 'https://example.com/late', 'summary', 'about', 2, 0, 1, 1)");
      try {
        expect(await ids(2)).toEqual([6, 5, 2, 1, 3, 99]);
      } finally {
        db.exec("DELETE FROM sites WHERE id = 99");
      }
      const backup = await exportData();
      await setCategorySiteOrder(2, null);
      await importData(backup);
      await expect(setCategorySiteOrder(2, [1, 1, 2, 3, 4, 5])).rejects.toMatchObject({ status: 409 });
      await expect(setCategorySiteOrder(2, [1, 2, 3, 4, 5, 999])).rejects.toMatchObject({ status: 409 });
      await expect(setCategorySiteOrder(2, [1])).rejects.toMatchObject({ status: 409 });
      expect((await getCategorySiteOrder(2)).siteIds).toEqual(manual);
    } finally {
      await setCategorySiteOrder(2, null);
    }
    expect(await ids(2)).toEqual(initial);
  });

  it("保留推荐优先，同一优先级的主分类资源按后台顺序排列，再显示跨分类资源", async () => {
    const adminIds = (await listAdminSites())
      .filter((site) => site.category.id === 2 && site.published)
      .map(({ id }) => id);
    expect(adminIds).toEqual([2, 3, 5]);
    const first = await listSites({ categoryId: 2, sort: "curated", pageSize: 3 });
    expect(first.items.map(({ id }) => id)).toEqual([3, 1, 2]);
    expect(first.total).toBe(5);
    const second = await listSites({ categoryId: 2, sort: "curated", pageSize: 3, page: 2 });
    expect(second.items.map(({ id }) => id)).toEqual([5, 6]);
    expect((await listSites({ categoryId: 2, sort: "name" })).items.map(({ id }) => id)).toEqual([1, 2, 3, 5, 6]);

    await reorderSites([{ categoryId: 2, siteIds: [5, 2, 3, 4] }]);
    expect((await listSites({ categoryId: 2 })).items.map(({ id }) => id)).toEqual([3, 1, 5, 2, 6]);
  });

  it("列表与详情使用相同的字段和可见分类", async () => {
    getDb().exec("UPDATE categories SET enabled = 0 WHERE id = 1");
    try {
      const { items, total } = await listSites({ categoryId: 2 });
      expect(total).toBe(5);
      const crossListed = items.find((item) => item.slug === "secondary");
      expect(crossListed?.categories.map(({ id }) => id)).toEqual([2]);
      expect(crossListed).toEqual(await getSiteBySlug("secondary"));
      expect((await listSites({ categoryId: 2, page: 99 })).items).toEqual([]);
    } finally {
      getDb().exec("UPDATE categories SET enabled = 1 WHERE id = 1");
    }
  });

  it("卡片接口仅传送前四个标签，但仍可按其他标签筛选", async () => {
    const db = getDb();
    db.exec(`
      INSERT INTO tag_groups (id, name) VALUES (101, '卡片测试');
      INSERT INTO tags (id, group_id, name) VALUES
        (101, 101, '甲'), (102, 101, '乙'), (103, 101, '丙'), (104, 101, '丁'), (105, 101, '戊');
      INSERT INTO site_tags (site_id, tag_id) VALUES (1, 101), (1, 102), (1, 103), (1, 104), (1, 105);
    `);
    try {
      const options = { categoryId: 2, tagIds: [105] };
      const full = await listSites(options);
      const cards = await listSiteCards(options);
      expect(full.total).toBe(1);
      expect(cards.total).toBe(full.total);
      expect(cards.items[0]).toMatchObject({
        id: full.items[0].id, slug: full.items[0].slug,
        categories: full.items[0].categories.map(({ id, name, color }) => ({ id, name, color })),
        tags: full.items[0].tags.slice(0, 4).map(({ id, name }) => ({ id, name })),
      });
      expect(cards.items[0]).not.toHaveProperty("description");
      expect(cards.items[0].tags).toHaveLength(4);
    } finally {
      db.exec("DELETE FROM site_tags WHERE tag_id BETWEEN 101 AND 105; DELETE FROM tags WHERE group_id = 101; DELETE FROM tag_groups WHERE id = 101;");
    }
  });

  it("教会与机构和神学院校按地区排序，默认保留推荐优先", async () => {
    const db = getDb();
    db.exec(`
      INSERT OR IGNORE INTO categories (id, name, icon, color) VALUES (3, 'Organizations', 'book', '#001'), (4, 'Seminaries', 'book', '#001');
      INSERT INTO tag_groups (id, name) VALUES (202, '所在地区'), (203, '来源性质');
      INSERT INTO tags (id, group_id, name) VALUES
        (201, 202, '中国大陆'), (202, 202, '港澳台'), (203, 202, '亚洲其他'),
        (204, 202, '欧洲'), (205, 202, '北美'), (206, 202, '国际'), (207, 203, '国际机构');
      INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, position, featured) VALUES
        (201, 'far', 'A', 'https://example.com/far', 'regional sample', 'about', 3, 0, 0),
        (202, 'europe', 'B', 'https://example.com/europe', 'regional sample', 'about', 3, 1, 0),
        (203, 'asia', 'C', 'https://example.com/asia', 'regional sample', 'about', 3, 2, 0),
        (204, 'near', 'D', 'https://example.com/near', 'regional sample', 'about', 4, 3, 0),
        (205, 'mainland', 'E', 'https://example.com/mainland', 'regional sample', 'about', 3, 4, 0),
        (206, 'featured-far', 'F', 'https://example.com/featured-far', 'regional sample', 'about', 3, 5, 1),
        (207, 'international', 'G', 'https://example.com/international', 'regional sample', 'about', 3, 6, 0),
        (208, 'unknown', 'H', 'https://example.com/unknown', 'regional sample', 'about', 3, 7, 0);
      INSERT INTO site_tags (site_id, tag_id) VALUES
        (201, 205), (202, 204), (203, 203), (204, 202), (204, 205), (205, 201), (206, 205), (207, 206);
      INSERT INTO site_extra_categories (site_id, category_id) VALUES
        (204, 3), (201, 4), (202, 4), (203, 4), (205, 4), (206, 4), (207, 4), (208, 4);
    `);
    try {
      for (const categoryId of [3, 4]) {
        const options = { categoryId, query: "regional sample", pageSize: 4 };
        expect((await listSiteCards(options)).items.map(({ id }) => id)).toEqual([206, 205, 204, 203]);
        expect((await listSiteCards({ ...options, page: 2 })).items.map(({ id }) => id)).toEqual([202, 201, 207, 208]);
      }
      db.exec("INSERT INTO site_tags (site_id, tag_id) VALUES (207, 207); UPDATE sites SET mainland_access_status = 'INACCESSIBLE' WHERE id = 207");
      for (const locale of [undefined, "zh-Hant", "en"] as const) {
        const options = { categoryId: 3, query: "regional sample", locale, pageSize: 3, categorySnapshot: true };
        expect((await listSiteCards(options)).items.map(({ id }) => id)).toEqual([206, 207, 205]);
        expect((await listSites({ ...options, categoryId: 4 })).items.map(({ id }) => id)).toEqual([206, 205, 204]);
      }
      expect((await listSites({ categoryId: 3, query: "regional sample", sort: "name" })).items.map(({ id }) => id))
        .toEqual([201, 202, 203, 204, 205, 206, 207, 208]);
    } finally {
      db.exec("DELETE FROM sites WHERE id BETWEEN 201 AND 208; DELETE FROM tags WHERE group_id IN (202, 203); DELETE FROM tag_groups WHERE id IN (202, 203); DELETE FROM categories WHERE id IN (3, 4);");
    }
  });

  it("按推荐、大陆直连状态与语言排序", async () => {
    getDb().exec(`
      INSERT INTO categories (id, name, icon, color) VALUES (3, 'Language category', 'book', '#001');
      INSERT INTO tag_groups (id, name) VALUES (1, '语言');
      INSERT INTO tags (id, group_id, name) VALUES (1, 1, '中文'), (2, 1, '英文'), (3, 1, '中英双语'), (4, 1, '多语言');
      INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, position, featured) VALUES
        (10, 'english-example', 'A', 'https://example.com/en', 'language sample', 'about', 3, 0, 0),
        (11, 'chinese-example', 'B', 'https://example.com/zh', 'language sample', 'about', 3, 1, 0),
        (12, 'multilingual-example', 'C', 'https://example.com/multi', 'language sample', 'about', 3, 2, 0),
        (13, 'bilingual-example', 'D', 'https://example.com/bilingual', 'language sample', 'about', 3, 3, 0),
        (14, 'untagged-example', 'E', 'https://example.com/any', 'language sample', 'about', 3, 4, 0),
        (15, 'featured-english-example', 'F', 'https://example.com/featured-en', 'language sample', 'about', 3, 5, 1),
        (16, 'chinese-direct-example', 'G', 'https://example.com/direct-zh', 'language sample', 'about', 3, 6, 0);
      INSERT INTO site_tags (site_id, tag_id) VALUES (10, 2), (11, 1), (11, 2), (12, 2), (12, 4), (13, 3), (15, 2), (16, 1);
      UPDATE sites SET mainland_access_status = 'ACCESSIBLE' WHERE id IN (10, 16);
      UPDATE sites SET mainland_access_status = 'PARTIAL' WHERE id IN (11, 12);
      UPDATE sites SET mainland_access_status = 'INACCESSIBLE' WHERE id IN (13, 15);
    `);
    const expected = [15, 16, 11, 10, 12, 14, 13];
    expect((await listSites({ categoryId: 3 })).items.map(({ id }) => id)).toEqual(expected);
    expect((await listSites({ query: "language sample" })).items.map(({ id }) => id)).toEqual(expected);
    expect((await listSites({ categoryId: 3, sort: "name" })).items.map(({ id }) => id)).toEqual([10, 11, 12, 13, 14, 15, 16]);

    // An English-speaking site's access status cannot place it below a Chinese recommendation.
    const db = getDb();
    db.exec("UPDATE sites SET featured = 1 WHERE id = 16");
    const enOptions = { categoryId: 3, locale: "en" } as const;
    const englishOrder = [15, 10, 11, 12, 13, 16, 14];
    expect((await listSites(enOptions)).items.map(({ id }) => id)).toEqual(englishOrder);
    expect((await listSiteCards({ ...enOptions, categorySnapshot: true })).items.map(({ id }) => id)).toEqual(englishOrder);
    db.exec("UPDATE sites SET mainland_access_status = 'INACCESSIBLE' WHERE id IN (10, 11, 12, 16)");
    expect((await listSites(enOptions)).items.map(({ id }) => id)).toEqual(englishOrder);
    expect((await listSites({ ...enOptions, sort: "name" })).items.map(({ id }) => id)).toEqual([10, 11, 12, 13, 14, 15, 16]);
  });

  it("独立保存与清空中英文配图，旧编辑请求保留英文配置", async () => {
    const input: SiteInput = {
      nameZh: "双语配图测试", slug: "localized-test", url: "https://example.org/zh",
      shortDescription: "summary", description: "about", tagIds: [], categoryId: 2,
      mainlandAccessStatus: "UNTESTED", imagePaths: ["/site-images/chinese.webp"],
    };
    const englishImages = ["/site-images/first-en.webp", "/api/uploads/second-en.webp"];
    const englishUrl = "https://example.org/en";
    const site = await createSite({ ...input, imagePathsEn: englishImages, urlEn: englishUrl });
    try {
      expect(site.imagePathsEn).toEqual(englishImages);
      expect(site.urlEn).toBe(englishUrl);
      const publicDetail = async (locale?: "en" | "zh-Hant") => JSON.parse((await getPublicSiteJson(site.slug, locale))!);
      expect(await publicDetail("en")).toMatchObject({ imagePaths: englishImages, imagePath: englishImages[0], url: englishUrl });
      expect(await publicDetail()).toMatchObject({ imagePaths: input.imagePaths, url: input.url });
      expect(await publicDetail("zh-Hant")).toMatchObject({ imagePaths: input.imagePaths, url: input.url });
      expect(await updateSite(site.id, { ...input, imagePaths: [] })).toMatchObject({ imagePaths: [], imagePathsEn: englishImages, urlEn: englishUrl });
      expect((await listSites({ locale: "en", query: "双语配图测试" })).items[0]).toMatchObject({ imagePaths: englishImages, url: englishUrl });
      await updateSite(site.id, { ...input, imagePathsEn: [], urlEn: null });
      expect(await publicDetail("en")).toMatchObject({ imagePaths: input.imagePaths, imagePath: input.imagePaths?.[0], url: input.url });
      expect(await publicDetail()).toMatchObject({ imagePaths: input.imagePaths, url: input.url });
    } finally {
      getDb().prepare("DELETE FROM sites WHERE id = ?").run(site.id);
    }
  });
});
