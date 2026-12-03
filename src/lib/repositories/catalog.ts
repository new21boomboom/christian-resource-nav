import "server-only";

import { defaultPageSize, maxPageSize } from "@/lib/constants";
import { getDb } from "@/lib/db";
import type {
  AdminSite,
  AvailabilityStatus,
  HealthStatus,
  MainlandAccessFilter,
  MainlandAccessStatus,
  Category,
  Paginated,
  SiteAvailabilityFilter,
  SiteDetail,
  SiteSettings,
  SiteSummary,
  Tag,
  TagGroup,
} from "@/lib/types";
import { clamp, toBoolean } from "@/lib/utils";

type Row = Record<string, unknown>;

function mapSettings(row: Row): SiteSettings {
  return {
    siteName: String(row.site_name),
    subtitle: String(row.subtitle),
    logoPath: row.logo_path ? String(row.logo_path) : null,
    heroText: String(row.hero_text),
    primaryColor: String(row.primary_color),
    aboutText: String(row.about_text),
    updatedAt: String(row.updated_at),
  };
}

function mapCategory(row: Row): Category {
  return {
    id: Number(row.id),
    name: String(row.name),
    icon: String(row.icon),
    color: String(row.color),
    description: String(row.description ?? ""),
    enabled: toBoolean(row.enabled),
    position: Number(row.position),
    ...(row.site_count !== undefined ? { siteCount: Number(row.site_count) } : {}),
  };
}

function mapTag(row: Row): Tag {
  return {
    id: Number(row.id),
    groupId: Number(row.group_id),
    name: String(row.name),
    color: String(row.color),
    enabled: toBoolean(row.enabled),
    position: Number(row.position),
  };
}

export function getSettings() {
  const row = getDb().prepare("SELECT * FROM site_settings WHERE id = 1").get() as Row;
  return mapSettings(row);
}

export function getCategories(options?: { includeDisabled?: boolean }) {
  const includeDisabled = options?.includeDisabled ?? false;
  const rows = getDb()
    .prepare(`
      SELECT c.*,
        COUNT(CASE WHEN s.published = 1 AND s.deleted_at IS NULL THEN 1 END) AS site_count
      FROM categories c
      LEFT JOIN (
        SELECT id AS site_id, category_id FROM sites
        UNION
        SELECT site_id, category_id FROM site_extra_categories
      ) membership ON membership.category_id = c.id
      LEFT JOIN sites s ON s.id = membership.site_id
      ${includeDisabled ? "" : "WHERE c.enabled = 1"}
      GROUP BY c.id
      ORDER BY c.position, c.id
    `)
    .all() as Row[];
  return rows.map(mapCategory);
}

export function getTagGroups(options?: { includeDisabled?: boolean }) {
  const includeDisabled = options?.includeDisabled ?? false;
  const db = getDb();
  const groups = db
    .prepare(`
      SELECT * FROM tag_groups
      ${includeDisabled ? "" : "WHERE enabled = 1"}
      ORDER BY position, id
    `)
    .all() as Row[];
  const tags = db
    .prepare(`
      SELECT t.* FROM tags t
      INNER JOIN tag_groups g ON g.id = t.group_id
      ${includeDisabled ? "" : "WHERE t.enabled = 1 AND g.enabled = 1"}
      ORDER BY g.position, t.position, t.id
    `)
    .all() as Row[];
  const tagsByGroup = new Map<number, Tag[]>();
  for (const row of tags) {
    const tag = mapTag(row);
    tagsByGroup.set(tag.groupId, [...(tagsByGroup.get(tag.groupId) ?? []), tag]);
  }
  return groups.map<TagGroup>((row) => ({
    id: Number(row.id),
    name: String(row.name),
    selectionMode: String(row.selection_mode) as TagGroup["selectionMode"],
    enabled: toBoolean(row.enabled),
    position: Number(row.position),
    tags: tagsByGroup.get(Number(row.id)) ?? [],
  }));
}

function loadSiteTags(siteIds: number[]) {
  if (siteIds.length === 0) return new Map<number, Tag[]>();
  const placeholders = siteIds.map(() => "?").join(",");
  const rows = getDb()
    .prepare(`
      SELECT st.site_id, t.*
      FROM site_tags st
      INNER JOIN tags t ON t.id = st.tag_id
      INNER JOIN tag_groups g ON g.id = t.group_id
      WHERE st.site_id IN (${placeholders})
      ORDER BY g.position, t.position, t.id
    `)
    .all(...siteIds) as Row[];
  const map = new Map<number, Tag[]>();
  for (const row of rows) {
    const siteId = Number(row.site_id);
    map.set(siteId, [...(map.get(siteId) ?? []), mapTag(row)]);
  }
  return map;
}

function loadExtraCategories(ids: number[], publicOnly: boolean) {
  const bySite = new Map<number, Category[]>();
  if (!ids.length) return bySite;
  const rows = getDb().prepare(`
    SELECT e.site_id, c.* FROM site_extra_categories e JOIN categories c ON c.id = e.category_id
    WHERE e.site_id IN (${ids.map(() => "?").join(",")}) ${publicOnly ? "AND c.enabled = 1" : ""}
    ORDER BY c.position, c.id
  `).all(...ids) as Row[];
  for (const row of rows) {
    const id = Number(row.site_id);
    const categories = bySite.get(id) ?? [];
    categories.push(mapCategory(row));
    bySite.set(id, categories);
  }
  return bySite;
}

function mapSite(row: Row, tags: Tag[], extra: Category[] = [], publicOnly = false): SiteDetail {
  const primary = mapCategory({
    id: row.category_id, name: row.category_name, icon: row.category_icon, color: row.category_color,
    description: row.category_description, enabled: row.category_enabled, position: row.category_position,
  });
  const categories = [primary, ...extra.filter((category) => category.id !== primary.id)]
    .filter((category) => !publicOnly || category.enabled);
  return {
    id: Number(row.id),
    slug: String(row.slug),
    nameZh: String(row.name_zh),
    nameOriginal: row.name_original ? String(row.name_original) : null,
    url: String(row.url),
    shortDescription: String(row.short_description),
    description: String(row.description),
    imagePath: row.image_path ? String(row.image_path) : null,
    logoPath: row.logo_path ? String(row.logo_path) : null,
    category: categories[0] ?? primary,
    categories,
    googlePlayUrl: row.google_play_url ? String(row.google_play_url) : null,
    appStoreUrl: row.app_store_url ? String(row.app_store_url) : null,
    tags,
    healthStatus: row.health_status as HealthStatus,
    healthCheckedAt: row.health_checked_at ? String(row.health_checked_at) : null,
    healthLastSuccessAt: row.health_last_success_at ? String(row.health_last_success_at) : null,
    mainlandAccessStatus: row.mainland_access_status as MainlandAccessStatus,
    mainlandAccessCheckedAt: row.availability_checked_at ? String(row.availability_checked_at) : null,
    mainlandAccessNote: String(row.availability_note ?? ""),
    availabilityStatus: String(row.availability_status) as AvailabilityStatus,
    availabilityCheckedAt: row.availability_checked_at
      ? String(row.availability_checked_at)
      : null,
    availabilityNote: String(row.availability_note ?? ""),
    featured: toBoolean(row.featured),
    published: toBoolean(row.published),
    position: Number(row.position),
    deletedAt: row.deleted_at ? String(row.deleted_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

const siteSelect = `
  SELECT s.*,
    c.name AS category_name,
    c.icon AS category_icon,
    c.color AS category_color,
    c.description AS category_description,
    c.enabled AS category_enabled,
    c.position AS category_position
  FROM sites s
  INNER JOIN categories c ON c.id = s.category_id
`;

const visibleMembership = `(c.enabled = 1 OR EXISTS (
  SELECT 1 FROM site_extra_categories e JOIN categories ec ON ec.id = e.category_id
  WHERE e.site_id = s.id AND ec.enabled = 1
))`;

export function countPublicSites() {
  const row = getDb().prepare(`SELECT COUNT(*) AS count FROM sites s JOIN categories c ON c.id = s.category_id
    WHERE s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`).get();
  return Number(row?.count ?? 0);
}

export interface SiteListOptions {
  query?: string;
  categoryId?: number;
  tagIds?: number[];
  availability?: SiteAvailabilityFilter;
  mainlandAccess?: MainlandAccessFilter;
  sort?: "curated" | "newest" | "checked" | "name";
  page?: number;
  pageSize?: number;
  publicOnly?: boolean;
  includeDeleted?: boolean;
}

export function groupTagIdsByGroup(
  rows: Array<{ id: number; groupId: number }>,
) {
  const byGroup = new Map<number, number[]>();
  for (const row of rows) {
    byGroup.set(row.groupId, [...(byGroup.get(row.groupId) ?? []), row.id]);
  }
  return byGroup;
}

export function listSites(options: SiteListOptions = {}): Paginated<SiteSummary> {
  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];
  const publicOnly = options.publicOnly ?? true;
  if (publicOnly) {
    where.push("s.published = 1", "s.deleted_at IS NULL", visibleMembership);
  } else if (!options.includeDeleted) {
    where.push("s.deleted_at IS NULL");
  }
  if (options.query?.trim()) {
    where.push(`(
      s.name_zh LIKE ? OR COALESCE(s.name_original, '') LIKE ? OR
      s.short_description LIKE ? OR s.description LIKE ? OR s.url LIKE ?
    )`);
    const like = `%${options.query.trim()}%`;
    params.push(like, like, like, like, like);
  }
  if (options.categoryId) {
    where.push(`EXISTS (SELECT 1 FROM categories fc WHERE fc.id = ? ${publicOnly ? "AND fc.enabled = 1" : ""}
      AND (fc.id = s.category_id OR EXISTS (SELECT 1 FROM site_extra_categories e WHERE e.site_id = s.id AND e.category_id = fc.id)))`);
    params.push(options.categoryId);
  }
  if (options.mainlandAccess === "OTHER") {
    where.push("s.mainland_access_status <> 'ACCESSIBLE'");
  } else if (options.mainlandAccess) {
    where.push("s.mainland_access_status = ?");
    params.push(options.mainlandAccess);
  } else if (options.availability) {
    if (options.availability === "OTHER") {
      where.push("s.availability_status <> 'DIRECT'");
    } else {
      where.push("s.availability_status = ?");
      params.push(options.availability);
    }
  }

  const selectedTagIds = [...new Set(options.tagIds ?? [])];
  if (selectedTagIds.length) {
    const placeholders = selectedTagIds.map(() => "?").join(",");
    const tagRows = db
      .prepare(`SELECT id, group_id FROM tags WHERE id IN (${placeholders})`)
      .all(...selectedTagIds) as Row[];
    const byGroup = groupTagIdsByGroup(
      tagRows.map((row) => ({ id: Number(row.id), groupId: Number(row.group_id) })),
    );
    for (const ids of byGroup.values()) {
      where.push(
        `EXISTS (SELECT 1 FROM site_tags st WHERE st.site_id = s.id AND st.tag_id IN (${ids.map(() => "?").join(",")}))`,
      );
      params.push(...ids);
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orderBy =
    options.sort === "newest"
      ? "s.created_at DESC, s.id DESC"
      : options.sort === "checked"
        ? "s.health_checked_at IS NULL, s.health_checked_at DESC, s.id"
        : options.sort === "name"
          ? "s.name_zh COLLATE NOCASE, s.id"
          : "s.featured DESC, c.position, s.position, s.id";
  const pageSize = clamp(options.pageSize ?? defaultPageSize, 1, maxPageSize);
  const page = Math.max(options.page ?? 1, 1);
  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM sites s INNER JOIN categories c ON c.id = s.category_id ${whereSql}`)
    .get(...params) as Row;
  const total = Number(totalRow.count);
  const rows = db
    .prepare(`${siteSelect} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, pageSize, (page - 1) * pageSize) as Row[];
  const tagMap = loadSiteTags(rows.map((row) => Number(row.id)));
  const extras = loadExtraCategories(rows.map((row) => Number(row.id)), publicOnly);
  const items = rows.map((row) => mapSite(row, tagMap.get(Number(row.id)) ?? [], extras.get(Number(row.id)), publicOnly));
  return {
    items,
    page,
    pageSize,
    total,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  };
}

export function listAdminSites(): AdminSite[] {
  const rows = getDb().prepare(`${siteSelect} ORDER BY s.featured DESC, c.position, s.position, s.id`).all() as Row[];
  const ids = rows.map((row) => Number(row.id));
  const tags = loadSiteTags(ids);
  const extras = loadExtraCategories(ids, false);
  return rows.map((row) => ({
    ...mapSite(row, tags.get(Number(row.id)) ?? [], extras.get(Number(row.id))),
    healthConsecutiveFailures: Number(row.health_consecutive_failures),
  }));
}

export function getSiteBySlug(slug: string, publicOnly = true) {
  const row = getDb()
    .prepare(`${siteSelect} WHERE s.slug = ? ${publicOnly ? `AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}` : ""}`)
    .get(slug) as Row | undefined;
  if (!row) return null;
  const tags = loadSiteTags([Number(row.id)]).get(Number(row.id)) ?? [];
  return mapSite(row, tags, loadExtraCategories([Number(row.id)], publicOnly).get(Number(row.id)), publicOnly);
}

export function getSiteById(id: number): AdminSite | null {
  const row = getDb().prepare(`${siteSelect} WHERE s.id = ?`).get(id) as Row | undefined;
  if (!row) return null;
  return { ...mapSite(row, loadSiteTags([id]).get(id) ?? [], loadExtraCategories([id], false).get(id)), healthConsecutiveFailures: Number(row.health_consecutive_failures) };
}
