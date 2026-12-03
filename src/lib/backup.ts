import "server-only";

import { z } from "zod";
import { ApiError } from "@/lib/api";
import { getDb, transaction } from "@/lib/db";
import { mainlandFromLegacy } from "@/lib/site-status";

const backupSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  tables: z.object({
    site_settings: z.array(z.record(z.string(), z.unknown())),
    categories: z.array(z.record(z.string(), z.unknown())),
    tag_groups: z.array(z.record(z.string(), z.unknown())),
    tags: z.array(z.record(z.string(), z.unknown())),
    sites: z.array(z.record(z.string(), z.unknown())),
    site_tags: z.array(z.record(z.string(), z.unknown())),
    site_extra_categories: z.array(z.record(z.string(), z.unknown())).optional(),
  }),
});

const exportTables = [
  "site_settings",
  "categories",
  "tag_groups",
  "tags",
  "sites",
  "site_tags",
  "site_extra_categories",
] as const;

export function exportData() {
  const db = getDb();
  return {
    schemaVersion: 1 as const,
    exportedAt: new Date().toISOString(),
    tables: Object.fromEntries(
      exportTables.map((table) => [table, db.prepare(`SELECT * FROM ${table}`).all()]),
    ),
  };
}

export function validateBackupPayload(input: unknown) {
  return backupSchema.safeParse(input);
}

export function importData(input: unknown) {
  const parsed = validateBackupPayload(input);
  if (!parsed.success) {
    throw new ApiError(400, "INVALID_BACKUP", "备份文件格式不正确", parsed.error.flatten());
  }
  const { tables } = parsed.data;
  transaction(() => {
    const db = getDb();
    db.exec("DELETE FROM site_tags; DELETE FROM availability_checks; DELETE FROM sites; DELETE FROM tags; DELETE FROM tag_groups; DELETE FROM categories; DELETE FROM site_settings;");
    const insertRows = (table: string, rows: Array<Record<string, unknown>>) => {
      const allowed = new Set((db.prepare(`PRAGMA table_info(${table})`).all()).map((column) => String(column.name)));
      for (const row of rows) {
        const columns = Object.keys(row);
        if (columns.some((column) => !allowed.has(column))) {
          throw new ApiError(400, "INVALID_BACKUP", "备份包含无法识别的数据字段");
        }
        if (!columns.length) continue;
        const statement = db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`);
        statement.run(...columns.map((column) => row[column] as string | number | null));
      }
    };
    insertRows("site_settings", tables.site_settings);
    insertRows("categories", tables.categories);
    insertRows("tag_groups", tables.tag_groups);
    insertRows("tags", tables.tags);
    insertRows("sites", tables.sites.map((row) => ({
      ...row,
      mainland_access_status: row.mainland_access_status ?? mainlandFromLegacy(row.availability_status),
    })));
    insertRows("site_tags", tables.site_tags);
    insertRows("site_extra_categories", tables.site_extra_categories ?? []);
  });
  return { imported: true, exportedAt: parsed.data.exportedAt };
}
