import { describe, expect, it } from "vitest";
import { validateBackupPayload } from "@/lib/backup";

describe("备份导入校验", () => {
  it("拒绝缺少版本和表结构的内容", () => {
    expect(validateBackupPayload({ hello: "world" }).success).toBe(false);
  });

  it("接受结构正确的空备份", () => {
    expect(validateBackupPayload({
      schemaVersion: 1,
      exportedAt: "2026-12-03T00:00:00.000Z",
      tables: { site_settings: [], categories: [], tag_groups: [], tags: [], sites: [], site_tags: [] },
    }).success).toBe(true);
  });
});
