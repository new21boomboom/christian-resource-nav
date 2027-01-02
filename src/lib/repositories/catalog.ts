import "server-only";
import { searchTerms } from "@/lib/search-synonyms";

import type { TranslatedLocale } from "@/lib/i18n/locales";

import { defaultPageSize, maxPageSize } from "@/lib/constants";
import { all, batch, one, sql } from "@/lib/data";
import type {
  AdminSite,
  SiteDetail,
  AvailabilityStatus,
  HealthStatus,
  MainlandAccessFilter,
  MainlandAccessStatus,
  Category,
  Paginated,
  SiteAvailabilityFilter,
  SiteCardData,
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

export async function getSettings() {
  const row = await one(sql("SELECT * FROM site_settings WHERE id = 1"));
  if (!row) throw new Error("Site settings have not been initialized");
  return mapSettings(row);
}

export async function getCategories(options?: { includeDisabled?: boolean }) {
  const includeDisabled = options?.includeDisabled ?? false;
  const rows = await all(sql(`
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
    `));
  return rows.map(row => includeDisabled ? { ...mapCategory(row), manualSiteOrder: row.site_order != null } : mapCategory(row));
}

export async function getTagGroups(options?: { includeDisabled?: boolean }) {
  const includeDisabled = options?.includeDisabled ?? false;
  const [groupResult, tagResult] = await batch([
    sql(`SELECT * FROM tag_groups ${includeDisabled ? "" : "WHERE enabled = 1"} ORDER BY position, id`),
    sql(`SELECT t.* FROM tags t INNER JOIN tag_groups g ON g.id = t.group_id
      ${includeDisabled ? "" : "WHERE t.enabled = 1 AND g.enabled = 1"}
      ORDER BY g.position, t.position, t.id`),
  ]);
  const groups = groupResult.results;
  const tags = tagResult.results;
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

async function loadSiteTags(siteIds: number[]) {
  if (siteIds.length === 0) return new Map<number, Tag[]>();
  const rows = await all(sql(`
      SELECT st.site_id, t.*
      FROM site_tags st
      INNER JOIN tags t ON t.id = st.tag_id
      INNER JOIN tag_groups g ON g.id = t.group_id
      WHERE st.site_id IN (SELECT value FROM json_each(?))
      ORDER BY g.position, t.position, t.id
    `, JSON.stringify(siteIds)));
  const map = new Map<number, Tag[]>();
  for (const row of rows) {
    const siteId = Number(row.site_id);
    map.set(siteId, [...(map.get(siteId) ?? []), mapTag(row)]);
  }
  return map;
}

async function loadExtraCategories(ids: number[], publicOnly: boolean) {
  const bySite = new Map<number, Category[]>();
  if (!ids.length) return bySite;
  const rows = await all(sql(`
    SELECT e.site_id, c.* FROM site_extra_categories e JOIN categories c ON c.id = e.category_id
    WHERE e.site_id IN (SELECT value FROM json_each(?)) ${publicOnly ? "AND c.enabled = 1" : ""}
    ORDER BY c.position, c.id
  `, JSON.stringify(ids)));
  for (const row of rows) {
    const id = Number(row.site_id);
    const categories = bySite.get(id) ?? [];
    categories.push(mapCategory(row));
    bySite.set(id, categories);
  }
  return bySite;
}

function dateOrNull(value: unknown) {
  return value ? String(value) : null;
}

function siteImagePaths(value: unknown, fallback?: unknown) {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.length) return parsed.filter((path): path is string => typeof path === "string");
    } catch {
      // Retain the legacy single-image field if an imported backup has invalid JSON.
    }
  }
  return fallback ? [String(fallback)] : [];
}

function mapSite(row: Row, tags: Tag[], extra: Category[] = [], publicOnly = false): SiteDetail {
  const primary = mapCategory({
    id: row.category_id, name: row.category_name, icon: row.category_icon, color: row.category_color,
    description: row.category_description, enabled: row.category_enabled, position: row.category_position,
  });
  const categories = [primary, ...extra.filter((category) => category.id !== primary.id)]
    .filter((category) => !publicOnly || category.enabled);
  const imagePaths = siteImagePaths(row.image_paths, row.image_path);
  return {
    id: Number(row.id),
    slug: String(row.slug),
    nameZh: String(row.name_zh),
    nameOriginal: row.name_original ? String(row.name_original) : null,
    url: String(row.url),
    shortDescription: String(row.short_description),
    description: String(row.description),
    imagePath: imagePaths[0] ?? null,
    imagePaths,
    logoPath: row.logo_path ? String(row.logo_path) : null,
    category: categories[0] ?? primary,
    categories,
    googlePlayUrl: row.google_play_url ? String(row.google_play_url) : null,
    appStoreUrl: row.app_store_url ? String(row.app_store_url) : null,
    tags,
    healthStatus: (row.health_manual_status ?? row.health_status) as HealthStatus,
    healthCheckedAt: dateOrNull(row.health_manual_at ?? row.health_checked_at),
    healthLastSuccessAt: dateOrNull(row.health_manual_status === "UP" ? row.health_manual_at : row.health_last_success_at),
    mainlandPending: row.mainland_pending as SiteDetail["mainlandPending"],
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

const pendingSql = `CASE WHEN s.mainland_access_status = 'UNTESTED' AND s.mainland_access_manual = 0
  AND s.mainland_probe_checked_at IS NOT NULL THEN
  CASE WHEN s.mainland_probe_summary LIKE '%本站自动探测%未连通' THEN 'INCONCLUSIVE' ELSE 'RETRY' END END`;

const siteSelect = `
  SELECT s.*, ${pendingSql} AS mainland_pending,
    c.name AS category_name,
    c.icon AS category_icon,
    c.color AS category_color,
    c.description AS category_description,
    c.enabled AS category_enabled,
    c.position AS category_position
  FROM sites s
  INNER JOIN categories c ON c.id = s.category_id
`;

export const visibleMembership = `(c.enabled = 1 OR EXISTS (
  SELECT 1 FROM site_extra_categories e JOIN categories ec ON ec.id = e.category_id
  WHERE e.site_id = s.id AND ec.enabled = 1
))`;

export async function countPublicSites() {
  const row = await one(sql(`SELECT COUNT(*) AS count FROM sites s JOIN categories c ON c.id = s.category_id
    WHERE s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`));
  return Number(row?.count ?? 0);
}

export interface SiteListOptions {
  locale?: TranslatedLocale;
  query?: string;
  /** Internal ranking only; not accepted from request parameters. */
  searchContext?: boolean;
  categoryId?: number;
  tagIds?: number[];
  categorySnapshot?: boolean;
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

// Keep the public list serialized through D1 so large pages do not require the
// Worker to decode hundreds of relation rows and serialize the objects again.
function categoryJson(alias: "c" | "ec", cards: boolean) {
  const label = `'id', ${alias}.id, 'name', ${alias}.name, 'color', ${alias}.color`;
  if (cards) return `json_object(${label})`;
  return `json_object(${label}, 'icon', ${alias}.icon, 'description', ${alias}.description,
    'enabled', json(CASE WHEN ${alias}.enabled = 1 THEN 'true' ELSE 'false' END), 'position', ${alias}.position)`;
}

function listedSiteJson(publicOnly: boolean, cards = false, locale?: TranslatedLocale, categorySnapshot = false, searchContext = false) {
  const localized = Boolean(locale);
  const imagePaths = `CASE ${locale === "en" ? "WHEN json_array_length(s.image_paths_en) > 0 THEN s.image_paths_en" : ""}
    WHEN s.image_paths <> '[]' THEN s.image_paths
    WHEN NULLIF(s.image_path, '') IS NOT NULL THEN json_array(s.image_path) ELSE '[]' END`;
  const categories = `(SELECT json_group_array(json(item)) FROM (
    SELECT ${categoryJson("c", cards)} AS item, 0 AS priority, c.position AS position, c.id AS id
    ${publicOnly ? "WHERE c.enabled = 1" : ""}
    UNION ALL
    SELECT ${categoryJson("ec", cards)}, 1, ec.position, ec.id
    FROM site_extra_categories e JOIN categories ec ON ec.id = e.category_id
    WHERE e.site_id = s.id AND ec.id <> c.id ${publicOnly ? "AND ec.enabled = 1" : ""}
    ORDER BY priority, position, id
  ))`;
  const tagFields = cards ? "'id', t.id, 'name', t.name" : `'id', t.id, 'groupId', t.group_id, 'name', t.name,
    'color', t.color, 'enabled', json(CASE WHEN t.enabled = 1 THEN 'true' ELSE 'false' END), 'position', t.position`;
  const context = searchContext ? `, 'searchDetail', ${localized ? "COALESCE(l.description, s.description)" : "s.description"}` : "";
  const fullFields = cards ? (categorySnapshot ? ", 'createdAt', s.created_at" : "") : `,
    'url', ${locale === "en" ? "COALESCE(NULLIF(s.url_en, ''), s.url)" : "s.url"},
    'description', ${localized ? 'COALESCE(l.description, s.description)' : 's.description'},
    'imagePath', NULLIF(json_extract(${imagePaths}, '$[0]'), ''),
    'imagePaths', json(${imagePaths}),
    'category', json_extract(${categories}, '$[0]'),
    'googlePlayUrl', NULLIF(s.google_play_url, ''), 'appStoreUrl', NULLIF(s.app_store_url, ''),
    'mainlandAccessCheckedAt', NULLIF(s.availability_checked_at, ''), 'mainlandAccessNote', s.availability_note,
    'availabilityStatus', s.availability_status, 'availabilityCheckedAt', NULLIF(s.availability_checked_at, ''),
    'availabilityNote', s.availability_note, 'published', json(CASE WHEN s.published = 1 THEN 'true' ELSE 'false' END),
    'position', s.position, 'deletedAt', NULLIF(s.deleted_at, ''), 'createdAt', s.created_at, 'updatedAt', s.updated_at`;
  return `json_object(
    'id', s.id, 'slug', s.slug, 'nameZh', s.name_zh, 'nameOriginal', NULLIF(s.name_original, ''),
    'shortDescription', ${localized ? 'COALESCE(l.short_description, s.short_description)' : 's.short_description'},
    ${localized ? "'displayName', COALESCE(l.display_name, s.name_zh)," : ''} 'logoPath', NULLIF(s.logo_path, ''),
    'categories', json(${categories}),
    'tags', json((SELECT json_group_array(json(item)) FROM (
      SELECT json_object(${tagFields}) AS item
      FROM site_tags st JOIN tags t ON t.id = st.tag_id JOIN tag_groups g ON g.id = t.group_id
      WHERE st.site_id = s.id ${searchContext ? "AND t.enabled = 1 AND g.enabled = 1" : ""}
      ORDER BY g.position, t.position, t.id ${cards && !categorySnapshot && !searchContext ? "LIMIT 4" : ""}
    ))),
    'mainlandPending', ${pendingSql},
    'healthStatus', COALESCE(s.health_manual_status, s.health_status),
    'healthCheckedAt', NULLIF(COALESCE(s.health_manual_at, s.health_checked_at), ''),
    'healthLastSuccessAt', NULLIF(CASE WHEN s.health_manual_status = 'UP' THEN s.health_manual_at ELSE s.health_last_success_at END, ''), 'mainlandAccessStatus', s.mainland_access_status,
    'featured', json(CASE WHEN s.featured = 1 THEN 'true' ELSE 'false' END)${fullFields}${context}
  )`;
}

export async function listSites(options: SiteListOptions = {}): Promise<Paginated<SiteSummary>> {
  const { itemsJson, ...meta } = await listSitesJson(options);
  return { ...meta, items: JSON.parse(itemsJson) as SiteSummary[] };
}

export async function listSiteCards(options: SiteListOptions = {}): Promise<Paginated<SiteCardData>> {
  const { itemsJson, ...meta } = await listSitesJson(options, "cards");
  return { ...meta, items: JSON.parse(itemsJson) as SiteCardData[] };
}

function translationJoin(locale?: TranslatedLocale) {
  if (locale !== "en" && locale !== "zh-Hant") return "";
  return `LEFT JOIN site_translations l ON l.slug = s.slug AND l.locale = '${locale}'`;
}

export async function listSitesJson(options: SiteListOptions = {}, view?: "cards") {
  const join = translationJoin(options.locale);
  const localized = Boolean(join);
  const where: string[] = [];
  const params: Array<string | number> = [];
  const publicOnly = options.publicOnly ?? true;
  if (publicOnly) {
    where.push("s.published = 1", "s.deleted_at IS NULL", visibleMembership);
  } else if (!options.includeDeleted) {
    where.push("s.deleted_at IS NULL");
  }
  const ranks: string[] = [];
  const rankParams: string[] = [];
  if (options.query?.trim()) {
    const names = `lower(concat_ws(char(10), s.name_zh, s.name_original${localized ? ", l.display_name" : ""}))`;
    const details = `lower(concat_ws(char(10), s.short_description, s.description${localized ? ", l.short_description, l.description" : ""}))`;
    const tags = `EXISTS (SELECT 1 FROM site_tags st JOIN tags t ON t.id = st.tag_id
      JOIN tag_groups tg ON tg.id = t.group_id WHERE st.site_id = s.id
      AND t.enabled = 1 AND tg.enabled = 1 AND lower(t.name) = term.value)`;
    // Match 福音FM and 圣经App without treating CFM or Happy as resource types.
    const hit = (field: string) => `(CASE WHEN term.value IN ('app','fm')
      THEN (' ' || ${field} || ' ') GLOB ('*[^a-z]' || term.value || '[^a-z]*')
      ELSE instr(${field}, term.value) END)`;
    const nameHit = hit(names);
    const otherHit = `(${hit(details)}
      OR (term.key = 0 AND term.value NOT IN ('app','fm') AND instr(lower(s.url), term.value)) OR ${tags})`;
    for (const variants of searchTerms(options.query)) {
      const bound = JSON.stringify(variants);
      where.push(`EXISTS (SELECT 1 FROM json_each(?) term WHERE ${nameHit} OR ${otherHit})`);
      params.push(bound);
      if (!options.sort || options.sort === "curated") {
        ranks.push(`(SELECT MIN(CASE WHEN ${nameHit} THEN (term.key > 0)
          WHEN ${otherHit} THEN 2 + (term.key > 0) END) FROM json_each(?) term)`);
        rankParams.push(bound);
      }
    }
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
    // One bound JSON value works for large selections and stays within D1's parameter limit.
    where.push(`NOT EXISTS (
      SELECT t.group_id FROM tags t WHERE t.id IN (SELECT value FROM json_each(?))
      GROUP BY t.group_id
      HAVING NOT EXISTS (
        SELECT 1 FROM site_tags st JOIN tags matched ON matched.id = st.tag_id
        WHERE st.site_id = s.id AND matched.group_id = t.group_id
          AND matched.id IN (SELECT value FROM json_each(?))
      )
    )`);
    const selection = JSON.stringify(selectedTagIds);
    params.push(selection, selection);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const { sql: orderBy, values: orderParams } = siteOrder(options, view === "cards" && publicOnly);
  const pageSize = clamp(options.pageSize ?? defaultPageSize, 1, maxPageSize);
  const page = Math.max(options.page ?? 1, 1);
  const from = `FROM sites s INNER JOIN categories c ON c.id = s.category_id ${join} ${whereSql}`;
  const [totalResult, siteResult] = await batch([
    sql(`SELECT COUNT(*) AS count ${from}`, ...params),
    sql(`SELECT json_group_array(json(item)) AS items FROM (
      SELECT ${listedSiteJson(publicOnly, view === "cards", options.locale, options.categorySnapshot, options.searchContext)} AS item ${from}
      ORDER BY ${ranks.length ? ranks.join(" + ") + ", " : ""}${orderBy} LIMIT ? OFFSET ?
    )`, ...params, ...rankParams, ...orderParams, pageSize, (page - 1) * pageSize),
  ]);
  const total = Number(totalResult.results[0].count);
  return {
    itemsJson: String(siteResult.results[0].items),
    page,
    pageSize,
    total,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  };
}

function siteOrder(options: SiteListOptions, homeCards: boolean) {
  const localized = Boolean(translationJoin(options.locale));
  const orderParams: number[] = [];
  let orderBy: string;
  switch (options.sort) {
    case "newest":
      orderBy = "s.created_at DESC, s.id DESC";
      break;
    case "checked":
      orderBy = "COALESCE(s.health_manual_at, s.health_checked_at) IS NULL, COALESCE(s.health_manual_at, s.health_checked_at) DESC, s.id";
      break;
    case "name":
      orderBy = `${localized ? "COALESCE(l.display_name, s.name_zh)" : "s.name_zh"} COLLATE NOCASE, s.id`;
      break;
    default: {
      const organizationTier = options.categoryId === 3 ? `CASE
        WHEN s.featured = 1 THEN 0
        WHEN EXISTS (
          SELECT 1 FROM site_tags st
          JOIN tags t ON t.id = st.tag_id AND t.enabled = 1 AND t.name = '国际机构'
          JOIN tag_groups g ON g.id = t.group_id AND g.enabled = 1 AND g.name = '来源性质'
          WHERE st.site_id = s.id
        ) THEN 1 ELSE 2 END` : "";
      const priority = options.locale === "en" && options.categoryId ? `
        NOT EXISTS (
          SELECT 1 FROM site_tags st
          JOIN tags t ON t.id = st.tag_id AND t.enabled = 1
          JOIN tag_groups g ON g.id = t.group_id AND g.enabled = 1 AND g.name = '语言'
          WHERE st.site_id = s.id AND t.name IN ('英文', '中英双语')
        ), ${organizationTier || "s.featured DESC"}` : `${organizationTier ? organizationTier + ", " : ""}CASE
        WHEN s.featured = 1 THEN 0
        WHEN s.mainland_access_status = 'INACCESSIBLE' THEN 6
        WHEN s.mainland_access_status = 'UNTESTED' THEN 5
        ELSE COALESCE((
          SELECT MIN(CASE
            WHEN t.name IN ('中文', '中英双语') THEN
              CASE s.mainland_access_status WHEN 'ACCESSIBLE' THEN 1 ELSE 2 END
            WHEN t.name = '英文' AND s.mainland_access_status = 'ACCESSIBLE' THEN 3
          END)
          FROM site_tags st
          INNER JOIN tags t ON t.id = st.tag_id AND t.enabled = 1
          INNER JOIN tag_groups g ON g.id = t.group_id AND g.enabled = 1 AND g.name = '语言'
          WHERE st.site_id = s.id
        ), 4)
      END`;
      const categoryPriority = options.categoryId ? "(s.category_id <> ?), c.position, c.id" : "c.position";
      // Unranked sites follow the saved list in their usual automatic order.
      const source = options.categoryId ? "SELECT site_order FROM categories WHERE id = ?"
        : homeCards ? "SELECT home_site_order FROM site_settings WHERE id = 1" : null;
      const manual = source ? `COALESCE((
        SELECT j.key FROM json_each((${source})) j WHERE j.value = s.id
      ), 2147483647), ` : "";
      if (options.categoryId) orderParams.push(options.categoryId, options.categoryId);
      // Keep PerfectCast at the end of its priority tier in Apps & Software.
      const categoryTail = options.categoryId === 5 ? "(s.slug = 'perfectcast-projection'), " : "";
      // Both categories use the nearest enabled region tag when a resource has several.
      const regionPriority = options.categoryId === 3 || options.categoryId === 4 ? `COALESCE((
        SELECT MIN(CASE t.name
          WHEN '中国大陆' THEN 0
          WHEN '港澳台' THEN 1
          WHEN '亚洲其他' THEN 2
          WHEN '欧洲' THEN 3
          WHEN '北美' THEN 4
        END)
        FROM site_tags st
        INNER JOIN tags t ON t.id = st.tag_id AND t.enabled = 1
        INNER JOIN tag_groups g ON g.id = t.group_id AND g.enabled = 1 AND g.name = '所在地区'
        WHERE st.site_id = s.id
      ), 5), ` : "";
      orderBy = `${manual}${priority}, ${categoryTail}${regionPriority}${categoryPriority}, s.position, s.id`;
      break;
    }
  }
  return sql(orderBy, ...orderParams);
}

export function orderMembers(id: number | "home") {
  const from = "FROM sites s JOIN categories c ON c.id = s.category_id WHERE s.deleted_at IS NULL";
  return id === "home" ? sql(`${from} AND s.published = 1 AND ${visibleMembership}`)
    : sql(`${from} AND (s.category_id = ? OR s.id IN
        (SELECT site_id FROM site_extra_categories WHERE category_id = ?))`, id, id);
}

export async function getCategorySiteOrder(id: number | "home") {
  const order = siteOrder(id === "home" ? {} : { categoryId: id }, id === "home");
  const from = orderMembers(id);
  const [category, members] = await batch([
    id === "home" ? sql("SELECT home_site_order IS NOT NULL AS manual FROM site_settings WHERE id = 1")
      : sql("SELECT site_order IS NOT NULL AS manual FROM categories WHERE id = ?", id),
    sql(`SELECT s.id, s.mainland_avg_ms, s.mainland_http_error ${from.sql}
      ORDER BY ${order.sql}`, ...from.values, ...order.values),
  ]);
  return {
    manual: Boolean(category.results[0]?.manual),
    siteIds: members.results.map(row => Number(row.id)),
    timings: Object.fromEntries(members.results.map(row => [Number(row.id), {
      averageMs: row.mainland_avg_ms, httpError: row.mainland_http_error,
    }])),
  };
}

export async function listAdminSites(): Promise<AdminSite[]> {
  const rows = await all(sql(`${siteSelect} ORDER BY c.position, c.id, s.position, s.id`));
  const ids = rows.map((row) => Number(row.id));
  const [tags, extras] = await Promise.all([loadSiteTags(ids), loadExtraCategories(ids, false)]);
  return rows.map((row) => ({
    ...mapSite(row, tags.get(Number(row.id)) ?? [], extras.get(Number(row.id))),
    ...adminSiteFields(row),
  }));
}

function adminSiteFields(row: Row) {
  return {
    imagePathsEn: siteImagePaths(row.image_paths_en),
    urlEn: row.url_en ? String(row.url_en) : null,
    healthConsecutiveFailures: Number(row.health_consecutive_failures),
  };
}

async function loadSiteRelations(row: Row, publicOnly: boolean) {
  const id = Number(row.id);
  const [tags, extras] = await Promise.all([loadSiteTags([id]), loadExtraCategories([id], publicOnly)]);
  return mapSite(row, tags.get(id) ?? [], extras.get(id), publicOnly);
}

export async function getPublicSiteJson(slug: string, locale?: TranslatedLocale) {
  const join = translationJoin(locale);
  const day = 86_400_000, offset = 8 * 3_600_000;
  const now = Date.now();
  const today = Math.floor((now + offset) / day);
  // Beijing calendar days. As in the probe, any HTTP response counts as reachable.
  const row = await one<{ item: string }>(sql(`SELECT json_set(${listedSiteJson(true, false, locale)},
    '$.mainlandHistory', json((
      SELECT json_object('today', ?,
        'days', json_group_object(probe_day, CASE
          WHEN telecom AND unicom AND mobile THEN 'ACCESSIBLE'
          WHEN telecom OR unicom OR mobile THEN 'PARTIAL' ELSE 'INACCESSIBLE' END),
        'averageMs', json_group_object(probe_day, CAST(round(total_ms / 3.0) AS INTEGER))
          FILTER (WHERE telecom AND unicom AND mobile AND total_ms IS NOT NULL))
      FROM (
        SELECT (checked_at + ${offset}) / ${day} AS probe_day, telecom, unicom, mobile,
          telecom_ms + unicom_ms + mobile_ms AS total_ms,
          (max(checked_at) OVER () + ${offset}) / ${day} AS last_day,
          row_number() OVER (PARTITION BY (checked_at + ${offset}) / ${day} ORDER BY checked_at DESC) AS rank
        FROM mainland_history WHERE site_id = s.id AND checked_at BETWEEN ? AND ?
      ) WHERE rank = 1 AND probe_day > last_day - 30
    ))) AS item
    FROM sites s INNER JOIN categories c ON c.id = s.category_id ${join}
    WHERE s.slug = ? AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`,
    today, now - 30 * day, now, slug));
  return row?.item;
}

export async function getSiteBySlug(slug: string, publicOnly = true) {
  const row = await one(sql(`${siteSelect} WHERE s.slug = ? ${publicOnly ? `AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}` : ""}`, slug));
  return row ? loadSiteRelations(row, publicOnly) : null;
}

export async function getSiteById(id: number): Promise<AdminSite | null> {
  const row = await one(sql(`${siteSelect} WHERE s.id = ?`, id));
  if (!row) return null;
  return { ...await loadSiteRelations(row, false), ...adminSiteFields(row) };
}
