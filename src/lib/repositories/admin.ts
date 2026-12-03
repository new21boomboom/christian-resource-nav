import "server-only";

import { ApiError } from "@/lib/api";
import { getDb, transaction } from "@/lib/db";
import { getCategories, getSettings, getSiteById, getTagGroups, listAdminSites } from "@/lib/repositories/catalog";
import type { SiteInput, SiteSettings } from "@/lib/types";
import { legacyFromMainland } from "@/lib/site-status";
import { slugify } from "@/lib/utils";

function uniqueSlug(requested: string, excludeId?: number) {
  const db = getDb();
  const base = slugify(requested);
  let candidate = base;
  let suffix = 2;
  while (true) {
    const row = db
      .prepare(`SELECT id FROM sites WHERE slug = ? ${excludeId ? "AND id != ?" : ""}`)
      .get(...(excludeId ? [candidate, excludeId] : [candidate]));
    if (!row) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

function nextPosition(table: "categories" | "tag_groups" | "tags" | "sites", scope?: { column: string; value: number }) {
  const db = getDb();
  const where = scope ? `WHERE ${scope.column} = ?` : "";
  const row = db
    .prepare(`SELECT COALESCE(MAX(position), -1) + 1 AS next FROM ${table} ${where}`)
    .get(...(scope ? [scope.value] : [])) as { next: number };
  return Number(row.next);
}

export function getDashboard() {
  return {
    settings: getSettings(),
    categories: getCategories({ includeDisabled: true }),
    tagGroups: getTagGroups({ includeDisabled: true }),
    sites: listAdminSites(),
  };
}

function replaceExtraCategories(siteId: number, primaryId: number, extraIds: number[]) {
  const db = getDb();
  const validCategory = db.prepare("SELECT 1 FROM categories WHERE id = ?");
  const ids = [...new Set(extraIds)].filter((id) => id !== primaryId);
  if (ids.some((id) => !validCategory.get(id))) throw new ApiError(400, "INVALID_CATEGORY", "找不到所选分类");
  db.prepare("DELETE FROM site_extra_categories WHERE site_id = ?").run(siteId);
  const add = db.prepare("INSERT INTO site_extra_categories (site_id, category_id) VALUES (?, ?)");
  for (const id of ids) add.run(siteId, id);
}

export function createSite(input: SiteInput) {
  return transaction(() => {
    const db = getDb();
    const slug = uniqueSlug(input.slug || input.nameOriginal || input.nameZh);
    const result = db
      .prepare(`
        INSERT INTO sites (
          slug, name_zh, name_original, url, short_description, description,
          logo_path, image_path, category_id, mainland_access_status, availability_status, availability_checked_at,
          availability_note, featured, published, position, google_play_url, app_store_url, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `)
      .run(
        slug,
        input.nameZh,
        input.nameOriginal || null,
        input.url,
        input.shortDescription,
        input.description,
        input.logoPath || null,
        input.imagePath ?? null,
        input.categoryId,
        input.mainlandAccessStatus,
        legacyFromMainland(input.mainlandAccessStatus),
        input.mainlandAccessStatus !== "UNTESTED" || input.mainlandAccessNote ? new Date().toISOString() : null,
        input.mainlandAccessNote || "",
        input.featured ? 1 : 0,
        input.published === false ? 0 : 1,
        nextPosition("sites", { column: "category_id", value: input.categoryId }),
        input.googlePlayUrl ?? null,
        input.appStoreUrl ?? null,
      );
    const id = Number(result.lastInsertRowid);
    replaceExtraCategories(id, input.categoryId, input.extraCategoryIds ?? []);
    const insertTag = db.prepare("INSERT OR IGNORE INTO site_tags (site_id, tag_id) VALUES (?, ?)");
    for (const tagId of input.tagIds) insertTag.run(id, tagId);
    return getSiteById(id)!;
  });
}

export function updateSite(id: number, input: SiteInput) {
  return transaction(() => {
    const db = getDb();
    const current = getSiteById(id);
    if (!current) throw new ApiError(404, "SITE_NOT_FOUND", "没有找到这个网站");
    const slug = input.slug ? uniqueSlug(input.slug, id) : current.slug;
    const mainlandNote = input.mainlandAccessNote || "";
    const mainlandChanged = current.mainlandAccessStatus !== input.mainlandAccessStatus;
    const mainlandEdited = mainlandChanged || mainlandNote !== current.mainlandAccessNote;
    db.prepare(`
      UPDATE sites SET
        slug = ?, name_zh = ?, name_original = ?, url = ?, short_description = ?,
        description = ?, logo_path = ?, image_path = ?, category_id = ?, mainland_access_status = ?, availability_status = ?,
        availability_checked_at = ?, availability_note = ?, featured = ?,
        published = ?, google_play_url = ?, app_store_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      slug,
      input.nameZh,
      input.nameOriginal || null,
      input.url,
      input.shortDescription,
      input.description,
      input.logoPath || null,
      input.imagePath === undefined ? current.imagePath : input.imagePath,
      input.categoryId,
      input.mainlandAccessStatus,
      mainlandChanged ? legacyFromMainland(input.mainlandAccessStatus) : current.availabilityStatus,
      mainlandEdited ? new Date().toISOString() : current.mainlandAccessCheckedAt,
      mainlandNote,
      input.featured ? 1 : 0,
      input.published === false ? 0 : 1,
      input.googlePlayUrl === undefined ? current.googlePlayUrl : input.googlePlayUrl,
      input.appStoreUrl === undefined ? current.appStoreUrl : input.appStoreUrl,
      id,
    );
    replaceExtraCategories(id, input.categoryId, input.extraCategoryIds ?? current.categories.slice(1).map(({ id }) => id));
    if (current.url !== input.url) {
      db.prepare(`UPDATE sites SET health_status = 'UNKNOWN', health_checked_at = NULL,
        health_last_success_at = NULL, health_consecutive_failures = 0 WHERE id = ?`).run(id);
      db.prepare("DELETE FROM site_check_leases WHERE site_id = ?").run(id);
    }
    db.prepare("DELETE FROM site_tags WHERE site_id = ?").run(id);
    const insertTag = db.prepare("INSERT OR IGNORE INTO site_tags (site_id, tag_id) VALUES (?, ?)");
    for (const tagId of input.tagIds) insertTag.run(id, tagId);
    return getSiteById(id)!;
  });
}

export function trashSite(id: number) {
  const result = getDb()
    .prepare("UPDATE sites SET deleted_at = CURRENT_TIMESTAMP, published = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(id);
  if (!result.changes) throw new ApiError(404, "SITE_NOT_FOUND", "没有找到这个网站");
}

export function restoreSite(id: number) {
  const result = getDb()
    .prepare("UPDATE sites SET deleted_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(id);
  if (!result.changes) throw new ApiError(404, "SITE_NOT_FOUND", "没有找到这个网站");
}

export function permanentlyDeleteSite(id: number) {
  const result = getDb().prepare("DELETE FROM sites WHERE id = ? AND deleted_at IS NOT NULL").run(id);
  if (!result.changes) {
    throw new ApiError(409, "SITE_NOT_IN_TRASH", "只有回收站中的网站可以永久删除");
  }
}

export function createCategory(input: { name: string; icon: string; color: string; description: string; enabled: boolean }) {
  const result = getDb()
    .prepare(`INSERT INTO categories (name, icon, color, description, enabled, position) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(input.name, input.icon, input.color, input.description, input.enabled ? 1 : 0, nextPosition("categories"));
  return getCategories({ includeDisabled: true }).find((item) => item.id === Number(result.lastInsertRowid))!;
}

export function updateCategory(id: number, input: { name: string; icon: string; color: string; description: string; enabled: boolean }) {
  const result = getDb()
    .prepare("UPDATE categories SET name = ?, icon = ?, color = ?, description = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(input.name, input.icon, input.color, input.description, input.enabled ? 1 : 0, id);
  if (!result.changes) throw new ApiError(404, "CATEGORY_NOT_FOUND", "没有找到这个分类");
  return getCategories({ includeDisabled: true }).find((item) => item.id === id)!;
}

export function deleteCategory(id: number, replacementId?: number) {
  transaction(() => {
    const db = getDb();
    const count = db.prepare(`SELECT COUNT(*) AS count FROM (
      SELECT id FROM sites WHERE category_id = ? UNION SELECT site_id FROM site_extra_categories WHERE category_id = ?
    )`).get(id, id) as { count: number };
    if (count.count > 0) {
      if (!replacementId || replacementId === id || !db.prepare("SELECT 1 FROM categories WHERE id = ?").get(replacementId)) {
        throw new ApiError(409, "CATEGORY_IN_USE", "此分类仍有网站，请先选择替代分类");
      }
      db.prepare("UPDATE sites SET category_id = ?, updated_at = CURRENT_TIMESTAMP WHERE category_id = ?").run(replacementId, id);
      db.prepare(`INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
        SELECT e.site_id, ? FROM site_extra_categories e JOIN sites s ON s.id = e.site_id
        WHERE e.category_id = ? AND s.category_id <> ?`).run(replacementId, id, replacementId);
      db.prepare(`DELETE FROM site_extra_categories WHERE category_id = ? OR
        (category_id = ? AND site_id IN (SELECT id FROM sites WHERE category_id = ?))`).run(id, replacementId, replacementId);
    }
    const result = db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    if (!result.changes) throw new ApiError(404, "CATEGORY_NOT_FOUND", "没有找到这个分类");
  });
}

export function createTagGroup(input: { name: string; selectionMode: string; enabled: boolean }) {
  const result = getDb()
    .prepare("INSERT INTO tag_groups (name, selection_mode, enabled, position) VALUES (?, ?, ?, ?)")
    .run(input.name, input.selectionMode, input.enabled ? 1 : 0, nextPosition("tag_groups"));
  return getTagGroups({ includeDisabled: true }).find((item) => item.id === Number(result.lastInsertRowid))!;
}

export function updateTagGroup(id: number, input: { name: string; selectionMode: string; enabled: boolean }) {
  const result = getDb()
    .prepare("UPDATE tag_groups SET name = ?, selection_mode = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(input.name, input.selectionMode, input.enabled ? 1 : 0, id);
  if (!result.changes) throw new ApiError(404, "TAG_GROUP_NOT_FOUND", "没有找到这个标签组");
  return getTagGroups({ includeDisabled: true }).find((item) => item.id === id)!;
}

export function deleteTagGroup(id: number) {
  const count = getDb().prepare("SELECT COUNT(*) AS count FROM tags WHERE group_id = ?").get(id) as { count: number };
  if (count.count > 0) throw new ApiError(409, "TAG_GROUP_IN_USE", "请先删除或移动标签组中的标签");
  const result = getDb().prepare("DELETE FROM tag_groups WHERE id = ?").run(id);
  if (!result.changes) throw new ApiError(404, "TAG_GROUP_NOT_FOUND", "没有找到这个标签组");
}

export function createTag(input: { groupId: number; name: string; color: string; enabled: boolean }) {
  const result = getDb()
    .prepare("INSERT INTO tags (group_id, name, color, enabled, position) VALUES (?, ?, ?, ?, ?)")
    .run(input.groupId, input.name, input.color, input.enabled ? 1 : 0, nextPosition("tags", { column: "group_id", value: input.groupId }));
  return getTagGroups({ includeDisabled: true }).flatMap((group) => group.tags).find((item) => item.id === Number(result.lastInsertRowid))!;
}

export function updateTag(id: number, input: { groupId: number; name: string; color: string; enabled: boolean }) {
  const result = getDb()
    .prepare("UPDATE tags SET group_id = ?, name = ?, color = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(input.groupId, input.name, input.color, input.enabled ? 1 : 0, id);
  if (!result.changes) throw new ApiError(404, "TAG_NOT_FOUND", "没有找到这个标签");
  return getTagGroups({ includeDisabled: true }).flatMap((group) => group.tags).find((item) => item.id === id)!;
}

export function deleteTag(id: number, replacementId?: number) {
  transaction(() => {
    const db = getDb();
    const count = db.prepare("SELECT COUNT(*) AS count FROM site_tags WHERE tag_id = ?").get(id) as { count: number };
    if (count.count > 0) {
      if (!replacementId || replacementId === id) {
        throw new ApiError(409, "TAG_IN_USE", "此标签仍被网站使用，请先选择替代标签");
      }
      db.prepare("INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT site_id, ? FROM site_tags WHERE tag_id = ?").run(replacementId, id);
    }
    db.prepare("DELETE FROM site_tags WHERE tag_id = ?").run(id);
    const result = db.prepare("DELETE FROM tags WHERE id = ?").run(id);
    if (!result.changes) throw new ApiError(404, "TAG_NOT_FOUND", "没有找到这个标签");
  });
}

export function updateSettings(input: Omit<SiteSettings, "updatedAt">) {
  getDb().prepare(`
    UPDATE site_settings SET site_name = ?, subtitle = ?, logo_path = ?, hero_text = ?,
      primary_color = ?, about_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1
  `).run(input.siteName, input.subtitle, input.logoPath || null, input.heroText, input.primaryColor, input.aboutText);
  return getSettings();
}

export function reorderRows(table: "categories" | "tag_groups" | "tags", ids: number[]) {
  transaction(() => {
    const statement = getDb().prepare(`UPDATE ${table} SET position = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
    ids.forEach((id, position) => statement.run(position, id));
  });
}

export function reorderSites(groups: Array<{ categoryId: number; siteIds: number[] }>) {
  transaction(() => {
    const statement = getDb().prepare("UPDATE sites SET category_id = ?, position = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
    const removeDuplicate = getDb().prepare("DELETE FROM site_extra_categories WHERE site_id = ? AND category_id = ?");
    for (const group of groups) {
      group.siteIds.forEach((id, position) => {
        statement.run(group.categoryId, position, id);
        removeDuplicate.run(id, group.categoryId);
      });
    }
  });
}
