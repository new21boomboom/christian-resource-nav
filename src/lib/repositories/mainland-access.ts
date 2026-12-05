import "server-only";

import { ApiError } from "@/lib/api-error";
import { all, one, sql } from "@/lib/data";
import { legacyFromMainland } from "@/lib/site-status";
import type { MainlandAccessEntry, MainlandAccessStatus } from "@/lib/types";

const pageSize = 20;

export async function listMainlandAccess(query: string, after: number) {
  const items = await all<MainlandAccessEntry>(sql(`SELECT id, slug, name_zh AS name, url,
      mainland_access_status AS status, availability_checked_at AS checkedAt
    FROM sites WHERE deleted_at IS NULL AND id > ?
      AND (? = '' OR instr(lower(name_zh), ?) > 0 OR instr(lower(name_original), ?) > 0 OR instr(lower(url), ?) > 0)
    ORDER BY id LIMIT ?`, after, query, query, query, query, pageSize + 1));
  return { items: items.slice(0, pageSize), nextAfter: items.length > pageSize ? items[pageSize - 1].id : null };
}

export async function updateMainlandAccess(id: number, status: MainlandAccessStatus) {
  const checkedAt = status === "UNTESTED" ? null : new Date().toISOString();
  const updated = await one<Pick<MainlandAccessEntry, "id" | "status" | "checkedAt">>(sql(`UPDATE sites SET
      mainland_access_status = ?, availability_status = ?, availability_checked_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND deleted_at IS NULL
    RETURNING id, mainland_access_status AS status, availability_checked_at AS checkedAt`,
  status, legacyFromMainland(status), checkedAt, id));
  if (!updated) throw new ApiError(404, "SITE_NOT_FOUND", "找不到这个资源，可能已被删除");
  return updated;
}
