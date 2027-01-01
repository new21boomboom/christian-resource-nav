import "server-only";

import { ApiError } from "@/lib/api";
import { all, batch, one, sql, type Statement } from "@/lib/data";
import { getCategories, getSettings, getSiteById, getTagGroups, listAdminSites, orderMembers } from "@/lib/repositories/catalog";
import type { SiteCopy, SiteInput, SiteSettings, SiteTranslations } from "@/lib/types";
import { legacyFromMainland } from "@/lib/site-status";
import { slugify } from "@/lib/utils";

async function withUniqueSlug<T>(requested: string, exclude: number | null, write: (slug: string) => Promise<T>) {
  const base = slugify(requested);
  for (let attempt = 0; attempt < 4; attempt++) {
    // A translation may outlive its site. Never attach that copy to a different resource.
    const candidates = await all<{ slug: string }>(sql(`SELECT slug FROM (
      SELECT slug FROM sites WHERE id IS NOT ?
      UNION ALL SELECT slug FROM site_translations WHERE NOT EXISTS
        (SELECT 1 FROM sites WHERE id = ? AND sites.slug = site_translations.slug)
    ) WHERE slug = ? OR slug GLOB ?`, exclude, exclude, base, `${base}-[0-9]*`));
    const used = new Set(candidates.map(({ slug }) => slug));
    let slug = base;
    for (let suffix = 2; used.has(slug); suffix++) slug = `${base}-${suffix}`;
    try {
      return await write(slug);
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes("UNIQUE constraint failed: sites.slug") || attempt === 3) throw error;
    }
  }
  throw new Error("Could not allocate a site slug");
}

export async function getDashboard() {
  const [settings, categories, tagGroups, sites, home] = await Promise.all([
    getSettings(), getCategories({ includeDisabled: true }), getTagGroups({ includeDisabled: true }), listAdminSites(),
    one(sql(`SELECT home_site_order IS NOT NULL AS manual,
      (SELECT count(*) ${orderMembers("home").sql}) AS total FROM site_settings WHERE id = 1`)),
  ]);
  return { settings, categories, tagGroups, sites, home: { manual: Boolean(home?.manual), total: Number(home?.total) } };
}

export async function getSiteTranslations(id: number): Promise<SiteTranslations> {
  const rows = await all<SiteCopy & { locale: string }>(sql(`SELECT locale, display_name AS displayName,
    short_description AS shortDescription, description FROM site_translations
    WHERE slug = (SELECT slug FROM sites WHERE id = ?)`, id));
  return Object.fromEntries(rows.map(({ locale, ...copy }) => [locale, copy]));
}

function relations(input: SiteInput, selector: Statement, creating = false) {
  const extraIds = JSON.stringify([...new Set(input.extraCategoryIds)].filter((id) => id !== input.categoryId));
  const site = `(${selector.sql})`;
  return [
    ...Object.entries(input.translations ?? {}).map(([locale, copy]) =>
      sql(`INSERT INTO site_translations (slug, locale, display_name, short_description, description)
        SELECT slug, ?, ?, ?, ? FROM sites WHERE id = ${site}
        ON CONFLICT (slug, locale) DO UPDATE SET display_name = excluded.display_name,
          short_description = excluded.short_description, description = excluded.description`,
      locale, copy.displayName, copy.shortDescription, copy.description, ...selector.values)),
    ...(input.extraCategoryIds === undefined && !creating ? [
      sql(`DELETE FROM site_extra_categories WHERE site_id = ${site} AND category_id = ?`, ...selector.values, input.categoryId),
    ] : [
      sql(`DELETE FROM site_extra_categories WHERE site_id = ${site}`, ...selector.values),
      sql(`INSERT INTO site_extra_categories (site_id, category_id)
        SELECT ${site}, value FROM json_each(?) WHERE ${site} IS NOT NULL`, ...selector.values, extraIds, ...selector.values),
    ]),
    sql(`DELETE FROM site_tags WHERE site_id = ${site}`, ...selector.values),
    sql(`INSERT INTO site_tags (site_id, tag_id)
      SELECT ${site}, value FROM json_each(?) WHERE ${site} IS NOT NULL`, ...selector.values,
      JSON.stringify([...new Set(input.tagIds)]), ...selector.values),
  ];
}

async function ensureExtraCategories(input: SiteInput) {
  const ids = [...new Set(input.extraCategoryIds)].filter((id) => id !== input.categoryId);
  if (ids.length && await one(sql(`SELECT 1 FROM json_each(?) selected
    WHERE NOT EXISTS (SELECT 1 FROM categories c WHERE c.id = selected.value) LIMIT 1`, JSON.stringify(ids)))) {
    throw new ApiError(400, "INVALID_CATEGORY", "找不到所选分类");
  }
}

export async function createSite(input: SiteInput) {
  await ensureExtraCategories(input);
  const imagePaths = input.imagePaths ?? (input.imagePath ? [input.imagePath] : []);
  const id = await withUniqueSlug(input.slug || input.nameOriginal || input.nameZh, null, async (slug) => {
    const [insert] = await batch([
      sql(`INSERT INTO sites (
        slug, name_zh, name_original, url, short_description, description,
        logo_path, image_path, image_paths, image_paths_en, url_en, category_id, mainland_access_status, availability_status, availability_checked_at,
        availability_note, featured, published, position, google_play_url, app_store_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        (SELECT COALESCE(MAX(position), -1) + 1 FROM sites WHERE category_id = ?), ?, ?, CURRENT_TIMESTAMP)`,
      slug, input.nameZh, input.nameOriginal || null, input.url, input.shortDescription, input.description,
      input.logoPath || null, imagePaths[0] ?? null, JSON.stringify(imagePaths),
      JSON.stringify(input.imagePathsEn ?? []), input.urlEn ?? null, input.categoryId, input.mainlandAccessStatus,
      legacyFromMainland(input.mainlandAccessStatus),
      input.mainlandAccessStatus !== "UNTESTED" || input.mainlandAccessNote ? new Date().toISOString() : null,
      input.mainlandAccessNote || "", Number(!!input.featured), Number(input.published !== false), input.categoryId,
      input.googlePlayUrl ?? null, input.appStoreUrl ?? null),
      ...relations(input, sql("SELECT id FROM sites WHERE slug = ?", slug), true),
    ]);
    return insert.meta.last_row_id;
  });
  return (await getSiteById(id))!;
}

export async function updateSite(id: number, input: SiteInput) {
  await ensureExtraCategories(input);
  const imagePaths = input.imagePaths ?? (input.imagePath === undefined ? undefined : input.imagePath ? [input.imagePath] : []);
  const update = async (slug: string | null) => {
    const note = input.mainlandAccessNote || "";
    const [, , result] = await batch([
      sql(`DELETE FROM site_check_leases WHERE site_id = ? AND EXISTS (SELECT 1 FROM sites WHERE id = ? AND url <> ?)`, id, id, input.url),
      sql(`UPDATE site_translations SET slug = ? WHERE slug = (SELECT slug FROM sites WHERE id = ?) AND slug <> ?`, slug, id, slug),
      sql(`UPDATE sites SET
        slug = COALESCE(?, slug), name_zh = ?, name_original = ?, url = ?, short_description = ?, description = ?, logo_path = ?,
        image_path = CASE WHEN ? THEN image_path ELSE ? END,
        image_paths = CASE WHEN ? THEN image_paths ELSE ? END,
        image_paths_en = COALESCE(?, image_paths_en),
        url_en = CASE WHEN ? THEN url_en ELSE ? END,
        category_id = ?, mainland_access_status = ?,
        availability_status = CASE WHEN mainland_access_status <> ? THEN ? ELSE availability_status END,
        availability_checked_at = CASE WHEN mainland_access_status <> ? OR availability_note <> ? THEN ? ELSE availability_checked_at END,
        availability_note = ?, featured = ?, published = ?,
        google_play_url = CASE WHEN ? THEN google_play_url ELSE ? END,
        app_store_url = CASE WHEN ? THEN app_store_url ELSE ? END,
        health_status = CASE WHEN url <> ? THEN 'UNKNOWN' ELSE health_status END,
        health_checked_at = CASE WHEN url <> ? THEN NULL ELSE health_checked_at END,
        health_last_success_at = CASE WHEN url <> ? THEN NULL ELSE health_last_success_at END,
        health_consecutive_failures = CASE WHEN url <> ? THEN 0 ELSE health_consecutive_failures END,
        updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      slug, input.nameZh, input.nameOriginal || null, input.url, input.shortDescription, input.description, input.logoPath || null,
      Number(imagePaths === undefined), imagePaths?.[0] ?? null, Number(imagePaths === undefined), JSON.stringify(imagePaths ?? []),
      input.imagePathsEn === undefined ? null : JSON.stringify(input.imagePathsEn),
      Number(input.urlEn === undefined), input.urlEn ?? null,
      input.categoryId, input.mainlandAccessStatus,
      input.mainlandAccessStatus, legacyFromMainland(input.mainlandAccessStatus), input.mainlandAccessStatus,
      note, new Date().toISOString(), note, Number(!!input.featured), Number(input.published !== false),
      Number(input.googlePlayUrl === undefined), input.googlePlayUrl ?? null,
      Number(input.appStoreUrl === undefined), input.appStoreUrl ?? null, input.url, input.url, input.url, input.url, id),
      ...relations(input, sql("SELECT id FROM sites WHERE id = ?", id)),
    ]);
    if (!result.meta.changes) throw new ApiError(404, "SITE_NOT_FOUND", "没有找到这个网站");
  };
  if (input.slug) await withUniqueSlug(input.slug, id, update);
  else await update(null);
  return (await getSiteById(id))!;
}

async function requireChange(query: Statement, status: number, code: string, message: string) {
  const [result] = await batch([query]);
  if (!result.meta.changes) throw new ApiError(status, code, message);
  return result.meta.last_row_id;
}

export async function trashSite(id: number) {
  await requireChange(sql("UPDATE sites SET deleted_at = CURRENT_TIMESTAMP, published = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?", id),
    404, "SITE_NOT_FOUND", "没有找到这个网站");
}

export async function restoreSite(id: number) {
  await requireChange(sql("UPDATE sites SET deleted_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?", id),
    404, "SITE_NOT_FOUND", "没有找到这个网站");
}

export async function permanentlyDeleteSite(id: number) {
  await requireChange(sql("DELETE FROM sites WHERE id = ? AND deleted_at IS NOT NULL", id),
    409, "SITE_NOT_IN_TRASH", "只有回收站中的网站可以永久删除");
}

type CategoryInput = { name: string; icon: string; color: string; description: string; enabled: boolean };
type TagGroupInput = { name: string; selectionMode: string; enabled: boolean };
type TagInput = { groupId: number; name: string; color: string; enabled: boolean };

const disabled = { includeDisabled: true };

export async function createCategory(input: CategoryInput) {
  const [result] = await batch([sql(`INSERT INTO categories (name, icon, color, description, enabled, position)
    VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM categories))`,
    input.name, input.icon, input.color, input.description, Number(input.enabled))]);
  return (await getCategories(disabled)).find(({ id }) => id === result.meta.last_row_id)!;
}

export async function updateCategory(id: number, input: CategoryInput) {
  await requireChange(sql(`UPDATE categories SET name = ?, icon = ?, color = ?, description = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    input.name, input.icon, input.color, input.description, Number(input.enabled), id), 404, "CATEGORY_NOT_FOUND", "没有找到这个分类");
  return (await getCategories(disabled)).find((item) => item.id === id)!;
}

export async function deleteCategory(id: number, replacementId?: number) {
  const queries = [];
  if (replacementId && replacementId !== id) {
    const replacement = "EXISTS (SELECT 1 FROM categories WHERE id = ?)";
    queries.push(
      sql(`UPDATE sites SET category_id = ?, updated_at = CURRENT_TIMESTAMP WHERE category_id = ? AND ${replacement}`, replacementId, id, replacementId),
      sql(`INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
        SELECT e.site_id, ? FROM site_extra_categories e JOIN sites s ON s.id = e.site_id
        WHERE e.category_id = ? AND s.category_id <> ? AND ${replacement}`, replacementId, id, replacementId, replacementId),
      sql(`DELETE FROM site_extra_categories WHERE (category_id = ? OR
        (category_id = ? AND site_id IN (SELECT id FROM sites WHERE category_id = ?))) AND ${replacement}`,
      id, replacementId, replacementId, replacementId),
    );
  }
  queries.push(sql(`DELETE FROM categories WHERE id = ? AND NOT EXISTS (SELECT 1 FROM sites WHERE category_id = ?)
    AND NOT EXISTS (SELECT 1 FROM site_extra_categories WHERE category_id = ?)`, id, id, id));
  if ((await batch(queries)).at(-1)!.meta.changes) return;
  if (await one(sql("SELECT 1 FROM categories WHERE id = ?", id))) {
    throw new ApiError(409, "CATEGORY_IN_USE", "此分类仍有网站，请先选择替代分类");
  }
  throw new ApiError(404, "CATEGORY_NOT_FOUND", "没有找到这个分类");
}

export async function createTagGroup(input: TagGroupInput) {
  const [result] = await batch([sql(`INSERT INTO tag_groups (name, selection_mode, enabled, position)
    VALUES (?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM tag_groups))`, input.name, input.selectionMode, Number(input.enabled))]);
  return (await getTagGroups(disabled)).find(({ id }) => id === result.meta.last_row_id)!;
}

export async function updateTagGroup(id: number, input: TagGroupInput) {
  await requireChange(sql("UPDATE tag_groups SET name = ?, selection_mode = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    input.name, input.selectionMode, Number(input.enabled), id), 404, "TAG_GROUP_NOT_FOUND", "没有找到这个标签组");
  return (await getTagGroups(disabled)).find((item) => item.id === id)!;
}

export async function deleteTagGroup(id: number) {
  const [result] = await batch([sql("DELETE FROM tag_groups WHERE id = ? AND NOT EXISTS (SELECT 1 FROM tags WHERE group_id = ?)", id, id)]);
  if (result.meta.changes) return;
  if (await one(sql("SELECT 1 FROM tag_groups WHERE id = ?", id))) {
    throw new ApiError(409, "TAG_GROUP_IN_USE", "请先删除或移动标签组中的标签");
  }
  throw new ApiError(404, "TAG_GROUP_NOT_FOUND", "没有找到这个标签组");
}

export async function createTag(input: TagInput) {
  const [result] = await batch([sql(`INSERT INTO tags (group_id, name, color, enabled, position)
    VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM tags WHERE group_id = ?))`,
    input.groupId, input.name, input.color, Number(input.enabled), input.groupId)]);
  return (await getTagGroups(disabled)).flatMap((group) => group.tags).find(({ id }) => id === result.meta.last_row_id)!;
}

export async function updateTag(id: number, input: TagInput) {
  await requireChange(sql("UPDATE tags SET group_id = ?, name = ?, color = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    input.groupId, input.name, input.color, Number(input.enabled), id), 404, "TAG_NOT_FOUND", "没有找到这个标签");
  return (await getTagGroups(disabled)).flatMap((group) => group.tags).find((item) => item.id === id)!;
}

export async function deleteTag(id: number, replacementId?: number) {
  const queries = [];
  if (replacementId && replacementId !== id) {
    const replacement = "EXISTS (SELECT 1 FROM tags WHERE id = ?)";
    queries.push(
      sql(`INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT site_id, ? FROM site_tags WHERE tag_id = ? AND ${replacement}`, replacementId, id, replacementId),
      sql(`DELETE FROM site_tags WHERE tag_id = ? AND ${replacement}`, id, replacementId),
    );
  }
  queries.push(sql("DELETE FROM tags WHERE id = ? AND NOT EXISTS (SELECT 1 FROM site_tags WHERE tag_id = ?)", id, id));
  if ((await batch(queries)).at(-1)!.meta.changes) return;
  if (await one(sql("SELECT 1 FROM tags WHERE id = ?", id))) {
    throw new ApiError(409, "TAG_IN_USE", "此标签仍被网站使用，请先选择替代标签");
  }
  throw new ApiError(404, "TAG_NOT_FOUND", "没有找到这个标签");
}

export async function updateSettings(input: Omit<SiteSettings, "updatedAt">) {
  await batch([sql(`UPDATE site_settings SET site_name = ?, subtitle = ?, logo_path = ?, hero_text = ?,
    primary_color = ?, about_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1`,
    input.siteName, input.subtitle, input.logoPath || null, input.heroText, input.primaryColor, input.aboutText)]);
  return getSettings();
}

export async function reorderRows(table: "categories" | "tag_groups" | "tags", ids: number[]) {
  await batch([sql(`UPDATE ${table} SET position = ordered.key, updated_at = CURRENT_TIMESTAMP
    FROM json_each(?) ordered WHERE ${table}.id = ordered.value`, JSON.stringify(ids))]);
}

export async function setCategorySiteOrder(id: number | "home", siteIds: number[] | null) {
  const order = siteIds === null ? null : JSON.stringify(siteIds);
  const from = orderMembers(id);
  const target = id === "home" ? "site_settings SET home_site_order" : "categories SET site_order";
  // Validate the complete membership in the same write; never reassign a site's primary category.
  await requireChange(sql(`WITH members AS (
      SELECT s.id ${from.sql}
    ), requested AS (SELECT value FROM json_each(?))
    UPDATE ${target} = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND (? IS NULL OR (
      (SELECT count(*) FROM members) = (SELECT count(*) FROM requested)
      AND NOT EXISTS (SELECT id FROM members EXCEPT SELECT value FROM requested)
    ))`, ...from.values, order, order, id === "home" ? 1 : id, order),
    409, "CATEGORY_MEMBERS_CHANGED", "分类中的网站已变化，请刷新后重新排序");
}

export async function reorderSites(groups: Array<{ categoryId: number; siteIds: number[] }>) {
  const items = new Map(groups.flatMap(({ categoryId, siteIds }) => siteIds.map((id, position) => [id, [id, categoryId, position]] as const)));
  const payload = JSON.stringify([...items.values()]);
  await batch([
    sql(`UPDATE sites SET category_id = json_extract(ordered.value, '$[1]'),
      position = json_extract(ordered.value, '$[2]'), updated_at = CURRENT_TIMESTAMP
      FROM json_each(?) ordered WHERE sites.id = json_extract(ordered.value, '$[0]')`, payload),
    sql(`DELETE FROM site_extra_categories WHERE (site_id, category_id) IN
      (SELECT json_extract(value, '$[0]'), json_extract(value, '$[1]') FROM json_each(?))`, payload),
  ]);
}
