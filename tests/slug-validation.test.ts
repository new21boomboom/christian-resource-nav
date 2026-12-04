import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/utils";
import { siteInputSchema } from "@/lib/validation";

describe("网站标识与访问状态", () => {
  it("相同名称会生成稳定 slug", () => {
    expect(slugify("Bible Gateway 中文")).toBe(slugify("Bible Gateway 中文"));
  });

  it("允许管理员填写大陆访问状态", () => {
    const parsed = siteInputSchema.parse({
      nameZh: "测试网站",
      url: "https://example.com",
      shortDescription: "用于验证的简短介绍",
      description: "完整介绍",
      categoryId: 1,
      tagIds: [],
      mainlandAccessStatus: "ACCESSIBLE",
      mainlandAccessNote: "已确认",
    });
    expect(parsed.mainlandAccessStatus).toBe("ACCESSIBLE");
  });
});
