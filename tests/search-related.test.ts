import type { SiteCardData } from "@/lib/types";
import { expect, it, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { searchModel, provider, searchTerms } from "../vps/search-model.mjs";
import { bibleIntent } from "../vps/search-bible.mjs";
import { rank, relatedSearch } from "../vps/search-related.mjs";

const origin = "https://example.org";
function post(data: unknown) {
  return new Request(origin, { method: "POST", headers: {
    origin, "content-type": "application/json", "x-real-ip": "192.0.2.1",
  }, body: JSON.stringify(data) });
}
const sample = { base: origin + "/v1/chat/completions", key: "dummy", model: "test", limit: 1, enabled: true };

it("keeps the provider secret server-side, binds it to its endpoint and persists the daily limit", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gm-model-"));
  try {
    const send = vi.fn(async () => ["电子书"]);
    const store = searchModel(dir, send);
    expect(await store.expand("q")).toBeNull();
    const settings = await store.admin(post({ ...sample, action: "save" }));
    expect(settings).toMatchObject({ configured: true, base: origin + "/v1" });
    expect(settings).not.toHaveProperty("key");
    expect(() => provider({ ...sample, key: "", base: "https://other.example" }, sample)).toThrow();
    expect(() => provider({ ...sample, base: "http://example.org" }, {})).toThrow();
    expect(await store.expand("q")).toEqual(["电子书"]);
    expect(await store.expand("q")).toEqual(["电子书"]);
    expect(await searchModel(dir, send).expand("new")).toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
    await store.admin(post({ ...sample, clear: true, enabled: false, action: "save" }));
    expect(store.ready()).toBe(false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

it("ranks only matching catalog cards, including Traditional Chinese titles", () => {
  const book = { nameZh: "恩道电子书", shortDescription: "中文电子书" };
  const course = { nameZh: "培训", shortDescription: "牧养训练" };
  expect(rank([course, book, { shortDescription: "音乐" }], "第3次牧養革命", null)).toEqual([course, book]);
  expect(rank([course, book], "unrelated", ["not-a-url"])).toEqual([]);
});

it("uses the model only on request for an empty search and keeps filters", async () => {
  const send = vi.fn(async () => ["电子书"]);
  const expand = vi.fn(async (_q: string, takeSlot: () => boolean) => takeSlot() ? send() : null);
  const list = vi.fn(async (options) => ({
    page: 1, pageSize: 100, totalPages: 1, total: Number(!options.query || options.query === "exact"),
    items: options.query ? [] : [{ shortDescription: "电子书" } as SiteCardData],
  }));
  const related = relatedSearch({ ready: () => true, expand }, origin, list);
  await related(post({ params: "q=unknown" }));
  await related(post({ params: "q=exact", ai: true }));
  expect(expand).not.toHaveBeenCalled();
  const r = await related(post({ params: "q=unknown&tag=2&category=3&lang=zh-Hant", ai: true }));
  expect((await r.json()).data.sites).toHaveLength(1);
  expect(expand).toHaveBeenCalledWith("unknown", expect.any(Function));
  expect(list.mock.calls.at(-1)?.[0]).toMatchObject({ categoryId: 3, tagIds:[2], locale:"zh-Hant", publicOnly:true });
  for (let i = 0; i < 3; i++) {
    const result = await related(post({ params: "q=书籍", ai: true }));
    expect((await result.json()).data.sites).toHaveLength(1);
  }
  expect(send).toHaveBeenCalledTimes(3);
});

it("shares an in-flight expansion and persists normalized terms across restarts without spending another slot", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gm-cache-"));
  try {
    const send = vi.fn(async () => ["牧养"]);
    const slot = vi.fn(() => true);
    const store = searchModel(dir, send);
    await store.admin(post({ ...sample, action: "save" }));
    expect(await Promise.all(["第3次牧養革命", " 第三次牧养革命 "].map(q => store.expand(q, slot))))
      .toEqual([["牧养"], ["牧养"]]);
    const restarted = searchModel(dir, send);
    expect(await restarted.expand("第三次牧養革命", slot)).toEqual(["牧养"]);
    expect(slot).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
    await restarted.admin(post({ ...sample, model: "changed", action: "save" }));
    expect(await restarted.expand("第三次牧养革命")).toBeNull();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

it("uses curated intent matches only when the filtered catalog has a candidate", async () => {
  const expand = vi.fn(async () => ["课程"]);
  const list = vi.fn(async ({ query, categoryId }) => ({
    page: 1, pageSize: 100,
    total: query ? 0 : 1, totalPages: 1, items: query ? [] : [{ shortDescription: categoryId ? "课程" : "电子书" } as SiteCardData],
  }));
  const related = relatedSearch({ ready: () => true, expand }, origin, list);
  const local = await related(post({ params: "q=第3次牧養革命", ai: true }));
  expect((await local.json()).data.sites).toHaveLength(1);
  expect(expand).not.toHaveBeenCalled();
  const fallback = await related(post({ params: "q=第三次牧养革命&category=3", ai: true }));
  expect((await fallback.json()).data.ai).toBe(true);
  expect(expand).toHaveBeenCalledTimes(1);
});

it("recognizes all 66 books, bilingual references and common shorthand without bare abbreviation matches", () => {
  const canon = "创世记 出埃及记 利未记 民数记 申命记 约书亚记 士师记 路得记 撒母耳记上 撒母耳记下 列王纪上 列王纪下 历代志上 历代志下 以斯拉记 尼希米记 以斯帖记 约伯记 诗篇 箴言 传道书 雅歌 以赛亚书 耶利米书 耶利米哀歌 以西结书 但以理书 何西阿书 约珥书 阿摩司书 俄巴底亚书 约拿书 弥迦书 那鸿书 哈巴谷书 西番雅书 哈该书 撒迦利亚书 玛拉基书 马太福音 马可福音 路加福音 约翰福音 使徒行传 罗马书 哥林多前书 哥林多后书 加拉太书 以弗所书 腓立比书 歌罗西书 帖撒罗尼迦前书 帖撒罗尼迦后书 提摩太前书 提摩太后书 提多书 腓利门书 希伯来书 雅各书 彼得前书 彼得后书 约翰一书 约翰二书 约翰三书 犹大书 启示录".split(" ");
  expect(canon).toHaveLength(66);
  for (const q of [...canon, "馬太福音", "約翰福音３：１６", "太5:3-12", "林前13章", "1 Cor 13", "Matthew", "Jn3:16"]) {
    expect(bibleIntent(q), q).toContain("在线圣经");
  }
  for (const q of ["太", "提前预备", "job training", "marketing", "书籍"]) expect(bibleIntent(q)).toBeNull();
});

it("recovers independent terms from bilingual model output", () => {
  const terms = searchTerms(["马太福音圣经书卷 Bible book of Matthew", "马太福音注释 commentary on Matthew",
    "马太福音查经 Bible study on Matthew", "马太福音讲道 sermons on Matthew", "https://example.org", null]);
  expect(terms).toEqual(expect.arrayContaining(["圣经", "查经", "注释", "讲道", "bible study"]));
  expect(terms).not.toContain("example");
  expect(rank([{ shortDescription: "提供圣经注释" }], "unknown", terms, true)).toHaveLength(1);
});

it("prefers relevant Bible tools without inference or accidental bookstore suggestions", async () => {
  const expand = vi.fn();
  const names = ["电子书", "在线圣经", "圣经注释", "讲道", "圣经原文", "有声圣经", "查经", "圣经动画", "中英文赞美诗排行榜", "蓝字圣经"];
  const list = vi.fn(async ({ query }) => ({
    page: 1, pageSize: 100, totalPages: 1, total: query ? 0 : names.length,
    items: query ? [] : names.map(nameZh => ({ nameZh, shortDescription: "" } as SiteCardData)),
  }));
  const related = relatedSearch({ ready: () => true, expand }, origin, list);
  for (const [q, name] of [["马太福音", "在线圣经"], ["羅馬書", "在线圣经"], ["馬太福音註釋", "圣经注释"],
    ["Matthew sermons", "讲道"], ["马太福音原文", "圣经原文"], ["诗篇朗读", "有声圣经"],
    ["约翰福音查经", "查经"], ["创世记动画", "圣经动画"], ["马太福音英文版", "蓝字圣经"]]) {
    const response = await related(post({ params: "q=" + q, ai: true }));
    expect((await response.json()).data.sites[0].nameZh, q).toBe(name);
  }
  expect(expand).not.toHaveBeenCalled();
});
it("finds film sites locally and recovers the original four failed model phrases without a second call", async () => {
  const expand = vi.fn(async () => ["福音电影", "基督教电影", "信仰影片", "christian films"]);
  const items = [
    { nameZh: "讲道视频", shortDescription: "视频课程" },
    { nameZh: "福音影视网", shortDescription: "影音平台", searchDetail: "介绍内容" },
  ];
  const list = vi.fn(async ({ query }) => ({ page: 1, pageSize: 100, total: query ? 0 : items.length, totalPages: 1, items: query ? [] : items as SiteCardData[] }));
  const related = relatedSearch({ ready: () => true, expand }, origin, list);
  for (const q of ["福音电影", "福音電影", "Christian films", "基督教纪录片"]) {
    const { data } = await (await related(post({ params: "q=" + q, ai: true }))).json();
    expect(data.sites).toEqual([{ nameZh: "福音影视网", shortDescription: "影音平台" }]);
  }
  expect(expand).not.toHaveBeenCalled();
  const { data } = await (await related(post({ params: "q=想看信仰故事片", ai: true }))).json();
  expect(data.ai).toBe(true);
  expect(data.sites[0].nameZh).toBe("福音影视网");
  expect(expand).toHaveBeenCalledTimes(1);
});

it("uses detail text and labels as weaker signals than titles and summaries", () => {
  const cards = [
    { shortDescription: "", searchDetail: "国语祷告" },
    { shortDescription: "", categories: [{ name: "祷告" }] },
    { shortDescription: "祷告" },
    { shortDescription: "", nameZh: "祷告" },
  ];
  expect(rank(cards, "", ["祷告"], true)).toEqual([...cards].reverse());
});
