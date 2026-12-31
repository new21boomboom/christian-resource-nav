import "server-only";

import { z } from "zod";
import { ApiError } from "@/lib/api";
import { commentBodyLimit, commentNameLimit, commentStatuses } from "@/lib/comment-types";
import { batch, sql, type SqlRow, type Statement } from "@/lib/data";
import { mainlandFromLegacy } from "@/lib/site-status";
import { siteInputSchema } from "@/lib/validation";

const commentBackupRow = z.object({
  id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  site_slug: z.string().min(1),
  name: z.string().min(1).max(commentNameLimit),
  body: z.string().min(1).max(commentBodyLimit),
  status: z.enum(commentStatuses),
  created_at: z.number().int().min(1_000_000_000_000).max(9_999_999_999_999),
  reviewed_at: z.number().int().min(1_000_000_000_000).max(9_999_999_999_999).nullable(),
}).refine((row) => row.status === "PENDING" ? row.reviewed_at === null : row.reviewed_at !== null);

const backupSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  tables: z.object({
    site_settings: z.array(z.record(z.string(), z.unknown())),
    categories: z.array(z.record(z.string(), z.unknown())),
    tag_groups: z.array(z.record(z.string(), z.unknown())),
    tags: z.array(z.record(z.string(), z.unknown())),
    sites: z.array(z.record(z.string(), z.unknown()).refine((row) => {
      if (!siteInputSchema.shape.urlEn.safeParse(row.url_en).success) return false;
      if (row.image_paths_en === undefined) return true;
      if (typeof row.image_paths_en !== "string") return false;
      try {
        return siteInputSchema.shape.imagePathsEn.safeParse(JSON.parse(row.image_paths_en)).success;
      } catch {
        return false;
      }
    }, "英文官网或配图格式不正确")),
    site_tags: z.array(z.record(z.string(), z.unknown())),
    site_translations: z.array(z.object({
      slug: z.string().min(1),
      locale: z.enum(["zh-Hant", "en"]),
      display_name: z.string().min(1).max(120),
      short_description: z.string().min(1).max(180),
      description: z.string().min(1).max(5000),
    })).optional(),
    site_extra_categories: z.array(z.record(z.string(), z.unknown())).optional(),
    mainland_history: z.array(z.record(z.string(), z.number().int().nonnegative().nullable())).optional(),
    resource_comments: z.array(commentBackupRow).optional(),
  }),
});

const exportTables = [
  "site_settings",
  "categories",
  "tag_groups",
  "tags",
  "sites",
  "site_translations",
  "site_tags",
  "site_extra_categories",
  "mainland_history",
] as const;

const commentSelect = `SELECT c.id, s.slug AS site_slug, c.name, c.body, c.status, c.created_at, c.reviewed_at
    FROM resource_comments c JOIN sites s ON s.id = c.site_id`;

export async function exportData() {
  const results = await batch([
    ...exportTables.map((table) => sql(`SELECT * FROM ${table}`)),
    sql(`${commentSelect} ORDER BY c.id`),
  ]);
  const catalogTables = Object.fromEntries(exportTables.map((table, index) => [table, results[index].results])) as Record<(typeof exportTables)[number], SqlRow[]>;
  for (const site of catalogTables.sites) {
    delete site.health_last_auto_round;
    delete site.health_auto_http_status;
    delete site.health_overseas_fallback;
    delete site.mainland_last_auto_round;
  }
  return {
    schemaVersion: 1 as const,
    exportedAt: new Date().toISOString(),
    tables: {
      ...catalogTables,
      resource_comments: results[exportTables.length].results as Array<z.infer<typeof commentBackupRow>>,
    },
  };
}

export function validateBackupPayload(input: unknown) {
  return backupSchema.safeParse(input);
}

function chunkRows<T>(rows: T[]) {
  const chunks: string[] = [];
  let entries: string[] = [];
  let bytes = 2;
  for (const row of rows) {
    const entry = JSON.stringify(row);
    const size = Buffer.byteLength(entry) + 1;
    if (size > 120_000) throw new ApiError(400, "INVALID_BACKUP", "备份中的单条记录过大");
    if (bytes + size > 120_000) {
      chunks.push(`[${entries.join(",")}]`);
      entries = [];
      bytes = 2;
    }
    entries.push(entry);
    bytes += size;
  }
  if (entries.length) chunks.push(`[${entries.join(",")}]`);
  return chunks;
}

function insertRows(table: string, rows: SqlRow[], allowed: Set<string>): Statement[] {
  const byColumns = new Map<string, { columns: string[]; values: unknown[][] }>();
  for (const row of rows) {
    const columns = Object.keys(row).sort();
    if (!columns.length) continue;
    if (columns.some((column) => !allowed.has(column) || (row[column] !== null && !["string", "number"].includes(typeof row[column])))) {
      throw new ApiError(400, "INVALID_BACKUP", "备份包含无法识别的数据字段");
    }
    const key = columns.join(",");
    const group = byColumns.get(key) ?? { columns, values: [] };
    group.values.push(columns.map((column) => row[column]));
    byColumns.set(key, group);
  }
  return [...byColumns.values()].flatMap(({ columns, values }) => chunkRows(values).map((json) =>
    sql(`INSERT INTO ${table} (${columns.map((name) => `"${name}"`).join(",")})
      SELECT ${columns.map((_, index) => `json_extract(value, '$[${index}]')`).join(",")} FROM json_each(?)`, json)));
}

export async function importData(input: unknown) {
  const parsed = validateBackupPayload(input);
  if (!parsed.success) {
    throw new ApiError(400, "INVALID_BACKUP", "备份文件格式不正确", parsed.error.flatten());
  }
  const { tables } = parsed.data;
  const restore = {
    ...tables,
    sites: tables.sites.map((row) => ({
      ...row,
      mainland_access_status: row.mainland_access_status ?? mainlandFromLegacy(row.availability_status),
      mainland_access_manual: row.mainland_access_manual ?? Number((row.mainland_access_status ?? mainlandFromLegacy(row.availability_status)) !== "UNTESTED"),
    })),
    site_extra_categories: tables.site_extra_categories ?? [],
  };
  const comments = tables.resource_comments;
  if (comments) {
    const slugs = new Set(tables.sites.map(({ slug }) => slug));
    if (new Set(comments.map(({ id }) => id)).size !== comments.length || comments.some(({ site_slug }) => !slugs.has(site_slug))) {
      throw new ApiError(400, "INVALID_BACKUP", "备份中的留言关联无效");
    }
  }
  // Older archives did not include translations. Leave existing copy intact.
  const restoreTables = exportTables.filter(table => restore[table] !== undefined);
  const schema = await batch(restoreTables.map((table) => sql(`PRAGMA table_info(${table})`)));
  const writes = restoreTables.flatMap((table, index) => insertRows(table, restore[table]!,
    new Set(schema[index].results.map(({ name }) => String(name)))));
  await batch([
    ...(comments === undefined ? [sql(`INSERT INTO backup_preserved_comments ${commentSelect}`)] : []),
    sql("DELETE FROM availability_checks"),
    ...[...restoreTables].reverse().map((table) => sql(`DELETE FROM ${table}`)),
    ...writes,
    ...(comments === undefined ? [
      sql(`INSERT INTO resource_comments (id, site_id, name, body, status, created_at, reviewed_at)
        SELECT c.id, s.id, c.name, c.body, c.status, c.created_at, c.reviewed_at
        FROM backup_preserved_comments c JOIN sites s ON s.slug = c.site_slug`),
      sql("DELETE FROM backup_preserved_comments"),
    ] : chunkRows(comments).map((json) => sql(`INSERT INTO resource_comments (id, site_id, name, body, status, created_at, reviewed_at)
      SELECT json_extract(row.value, '$.id'), s.id, json_extract(row.value, '$.name'), json_extract(row.value, '$.body'),
        json_extract(row.value, '$.status'), json_extract(row.value, '$.created_at'), json_extract(row.value, '$.reviewed_at')
      FROM json_each(?) row JOIN sites s ON s.slug = json_extract(row.value, '$.site_slug')`, json))),
  ]);
  return { imported: true, exportedAt: parsed.data.exportedAt };
}
