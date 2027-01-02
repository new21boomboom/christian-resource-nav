import type { SiteCardData } from "@/lib/types";
import { expect, it, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { searchModel, provider } from "../vps/search-model.mjs";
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
