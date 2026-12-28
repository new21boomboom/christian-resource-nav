import { expect, test } from "vitest";
import { editorial } from "../vps/editorial.mjs";

test("guides use visible resources, current access and free course tags", () => {
  const sites = new Map();
  function add(slug: string, status: string, tag: number, category = 1) {
    sites.set(slug, { slug, id: sites.size + 1, featured: false, nameZh: slug, shortDescription: "Bible reading",
      categories: [{ id: category }], tags: [{ id: tag }], mainlandAccessStatus: status });
  }
  add("only-bible", "PARTIAL", 3);
  add("god66-bible", "ACCESSIBLE", 1);
  add("bible-gateway", "INACCESSIBLE", 3);
  add("thirdmill", "ACCESSIBLE", 22, 2);
  add("bible-study-fellowship", "UNTESTED", 20, 2);
  const { topics, related } = editorial(sites, "en", new Map());
  expect(topics[0].items.map((s: { slug: string }) => s.slug)).toEqual(["god66-bible", "only-bible"]);
  add("jingdu-bible", "PARTIAL", 1, 5);
  expect(editorial(sites, "zh-Hans", new Map()).topics[1].items).toMatchObject([{ slug: "jingdu-bible", access: "PARTIAL" }]);
  expect(topics[2].items.map((s: { slug: string }) => s.slug)).toEqual(["bible-study-fellowship"]);
  expect(related["only-bible"].items.map((s: { slug: string }) => s.slug)).toEqual(["bible-gateway", "god66-bible"]);
  expect(editorial(sites, "zh-Hans", new Map()).related["only-bible"].items[0].slug).toBe("god66-bible");
});
