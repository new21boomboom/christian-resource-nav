import { describe, expect, it } from "vitest";
import { moveSite } from "@/lib/reorder";

describe("网站拖拽排序", () => {
  const sites = [
    { id: 1, categoryId: 10, position: 0 },
    { id: 2, categoryId: 10, position: 1 },
    { id: 3, categoryId: 20, position: 0 },
  ];

  it("可以在同一分类内重新排序", () => {
    expect(moveSite(sites, 2, 10, 0).filter((site) => site.categoryId === 10).map((site) => site.id)).toEqual([2, 1]);
  });

  it("可以跨分类移动并重排位置", () => {
    const result = moveSite(sites, 1, 20, 1);
    expect(result.filter((site) => site.categoryId === 10)).toEqual([{ id: 2, categoryId: 10, position: 0 }]);
    expect(result.filter((site) => site.categoryId === 20).map((site) => site.id)).toEqual([3, 1]);
  });
});
