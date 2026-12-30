import "server-only";

import { ApiError } from "@/lib/api-error";
import { one, sql } from "@/lib/data";
import { readAdminPageRows } from "./admin-pagination";
import { legacyFromMainland } from "@/lib/site-status";
import type { MainlandAccessEntry, MainlandAccessStatus } from "@/lib/types";

const pageSize = 20;
const statusFields = `id, mainland_access_status AS status, availability_checked_at AS checkedAt,
  mainland_access_manual AS manual, mainland_auto_status AS autoStatus, mainland_auto_checked_at AS autoCheckedAt,
  mainland_probe_summary AS probeSummary, mainland_probe_checked_at AS probeCheckedAt,
  mainland_avg_ms AS averageMs, mainland_http_error AS httpError,
  health_status AS autoHealthStatus, health_checked_at AS autoHealthCheckedAt,
  health_manual_status AS manualHealthStatus, health_manual_at AS manualHealthCheckedAt`;

type SavedStatus = Omit<MainlandAccessEntry, "slug" | "name" | "url">;

export async function listMainlandAccess(query: string, after: number, requestedPage?: number | "last") {
  const selection = sql(`SELECT ${statusFields}, slug, name_zh AS name, url
    FROM sites WHERE deleted_at IS NULL AND id > ?
      AND (? = '' OR instr(lower(name_zh), ?) > 0 OR instr(lower(name_original), ?) > 0 OR instr(lower(url), ?) > 0)
    `, after, query, query, query, query);
  const { rows, page } = await readAdminPageRows<MainlandAccessEntry>(selection, pageSize, requestedPage);
  return { page, items: rows.slice(0, pageSize), nextAfter: rows.length > pageSize ? rows[pageSize - 1].id : null };
}

export async function updateMainlandAccess(id: number, status: MainlandAccessStatus | "AUTO") {
  const assignments = status === "AUTO" ? sql(`mainland_access_manual = 0,
    mainland_access_status = COALESCE(mainland_auto_status, 'UNTESTED'), availability_checked_at = mainland_auto_checked_at,
    availability_status = CASE mainland_auto_status WHEN 'ACCESSIBLE' THEN 'DIRECT' WHEN 'PARTIAL' THEN 'PARTIAL'
      WHEN 'INACCESSIBLE' THEN 'BLOCKED' ELSE 'UNTESTED' END`) : sql(`mainland_access_manual = 1,
    mainland_access_status = ?, availability_status = ?, availability_checked_at = ?`,
  status, legacyFromMainland(status), status === "UNTESTED" ? null : new Date().toISOString());
  const updated = await one<SavedStatus>(sql(`UPDATE sites SET ${assignments.sql}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND deleted_at IS NULL RETURNING ${statusFields}`, ...assignments.values, id));
  if (!updated) throw new ApiError(404, "SITE_NOT_FOUND", "找不到这个资源，可能已被删除");
  return updated;
}

export async function updateManualHealth(id: number, status: "UP" | "DOWN" | "AUTO") {
  const manual = status === "AUTO" ? null : status;
  const updated = await one<SavedStatus>(sql(`UPDATE sites SET health_manual_status = ?, health_manual_at = ?
    WHERE id = ? AND deleted_at IS NULL RETURNING ${statusFields}`, manual, manual ? new Date().toISOString() : null, id));
  if (!updated) throw new ApiError(404, "SITE_NOT_FOUND", "找不到这个资源，可能已被删除");
  return updated;
}
