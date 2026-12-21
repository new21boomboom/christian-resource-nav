import "server-only";

import { ApiError } from "@/lib/api-error";
import { one, sql } from "@/lib/data";
import { readAdminPageRows } from "./admin-pagination";
import { visibleMembership } from "@/lib/repositories/catalog";
import type { FeaturedEntry } from "@/lib/types";

const pageSize = 20;
type FeaturedRow = Omit<FeaturedEntry, "featured"> & { featured: number };

export async function listFeaturedSites(query: string, after: number, requestedPage?: number | "last") {
  const selection = sql(`SELECT s.id, s.slug, s.name_zh AS name, s.url, s.featured
    FROM sites s JOIN categories c ON c.id = s.category_id
    WHERE s.published = 1 AND s.deleted_at IS NULL AND s.id > ? AND ${visibleMembership}
      AND (? = '' OR instr(lower(s.name_zh), ?) > 0 OR instr(lower(s.name_original), ?) > 0 OR instr(lower(s.url), ?) > 0)
    `, after, query, query, query, query);
  const { rows, page } = await readAdminPageRows<FeaturedRow>(selection, pageSize, requestedPage);
  return {
    page,
    items: rows.slice(0, pageSize).map((row) => ({ ...row, featured: row.featured === 1 })),
    nextAfter: rows.length > pageSize ? rows[pageSize - 1].id : null,
  };
}

export async function updateSiteFeatured(id: number, featured: boolean) {
  const updated = await one<{ id: number; featured: number }>(sql(`UPDATE sites AS s SET featured = ?
    WHERE s.id = ? AND s.published = 1 AND s.deleted_at IS NULL
      AND EXISTS (SELECT 1 FROM categories c WHERE c.id = s.category_id AND ${visibleMembership})
    RETURNING id, featured`, Number(featured), id));
  if (!updated) throw new ApiError(404, "SITE_NOT_FOUND", "找不到这个公开资源，可能已下架或删除");
  return { id: updated.id, featured: updated.featured === 1 };
}
