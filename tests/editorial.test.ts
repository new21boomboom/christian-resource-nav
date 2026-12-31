import { expect, test } from "vitest";
import { editorial } from "../vps/editorial.mjs";

test("guides use visible resources, current access and Chinese course eligibility", () => {
  const sites = new Map();
  function add(slug: string, status: string, tag: number, category = 1) {
    sites.set(slug, { slug, id: sites.size + 1, featured: false, nameZh: slug, shortDescription: "Bible reading",
      categories: [{ id: category }], tags: [{ id: tag }], mainlandAccessStatus: status });
  }
  add("only-bible", "PARTIAL", 3);
  add("god66-bible", "ACCESSIBLE", 1);
  add("bible-gateway", "INACCESSIBLE", 3);
  add("liangyou-theological-seminary", "ACCESSIBLE", 22, 2);
  sites.get("liangyou-theological-seminary").tags.push({ id: 1 });
  add("svca-sunday-school", "UNTESTED", 1, 2);
  add("dao-voices", "UNTESTED", 1, 2);
  add("9marks-core-seminars", "ACCESSIBLE", 3, 2);
  const { topics, related, index } = editorial(sites, "en");
  expect(index.links).toHaveLength(4);
  for (const link of index.links) expect(link.intro?.trim()).toBeTruthy();
  expect(topics[0].items.map((s: { slug: string }) => s.slug)).toEqual(["god66-bible", "only-bible"]);
  add("jingdu-bible", "PARTIAL", 1, 5);
  expect(editorial(sites, "zh-Hans").topics[1].items).toMatchObject([{ slug: "jingdu-bible", note: "对照译本，再用原文词典查一个反复出现的词。" }]);
  expect(topics[2].items.map((s: { slug: string }) => s.slug)).toEqual(["dao-voices"]);
  expect(related["only-bible"].items.map((s: { slug: string }) => s.slug)).toEqual(["bible-gateway", "god66-bible"]);
  expect(editorial(sites, "zh-Hans").related["only-bible"].items[0].slug).toBe("god66-bible");
});

test("online Bibles include readers outside the Bible category and follow access changes", () => {
  const sites = new Map(["qimiaoshengjing", "h-land", "life-builds", "bibleeveryone"].map((slug, id) =>
    [slug, { slug, id, nameZh: slug, shortDescription: "", tags: [], categories: [{ id: 6 }],
      mainlandAccessStatus: id === 2 ? "UNTESTED" : "ACCESSIBLE" }]));
  const readers = () => editorial(sites, "zh-Hans").topics[0].items.map(({ slug }) => slug);
  expect(readers()).toEqual(["qimiaoshengjing", "h-land"]);
  sites.get("qimiaoshengjing")!.mainlandAccessStatus = "INACCESSIBLE";
  sites.get("life-builds")!.mainlandAccessStatus = "PARTIAL";
  expect(readers()).toEqual(["h-land", "life-builds"]);
});
