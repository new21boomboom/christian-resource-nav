import { describe, expect, it } from "vitest";
import { groupTagIdsByGroup } from "@/lib/repositories/catalog";

describe("标签组合规则", () => {
  it("同一标签组保留多个标签，不同组分开", () => {
    const groups = groupTagIdsByGroup([
      { id: 1, groupId: 10 },
      { id: 2, groupId: 10 },
      { id: 8, groupId: 20 },
    ]);
    expect(groups.get(10)).toEqual([1, 2]);
    expect(groups.get(20)).toEqual([8]);
  });
});
