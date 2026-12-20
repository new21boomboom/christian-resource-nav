// Only overlay public ranking and health fields in the temporary build database.
export async function applyCatalogStatus(db, origin) {
  const rows = new Map();
  let total;
  for (let page = 1; ; page++) {
    const url = new URL("/api/v1/sites", origin);
    url.search = new URLSearchParams({ view: "cards", sort: "name", pageSize: "24", page: String(page), fresh: "1" });
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
    const { ok, data, meta } = await response.json();
    total ??= meta?.total;
    if (!ok || !Array.isArray(data) || !Number.isSafeInteger(total) || total < 1 ||
        meta.page !== page || meta.total !== total || !data.length) throw new Error("Incomplete catalog");
    for (const row of data) {
      if (typeof row.featured !== "boolean" || !["UP", "DOWN", "UNKNOWN"].includes(row.healthStatus) ||
          !["ACCESSIBLE", "PARTIAL", "INACCESSIBLE", "UNTESTED"].includes(row.mainlandAccessStatus) ||
          [row.healthCheckedAt, row.healthLastSuccessAt].some(time => time !== null && !Number.isFinite(Date.parse(time)))) {
        throw new Error("Invalid catalog status");
      }
      rows.set(row.slug, row);
    }
    if (page >= meta.totalPages) break;
  }
  if (rows.size !== total) throw new Error("Catalog changed during build");
  const update = db.prepare(`UPDATE sites SET featured=?, mainland_access_status=?, health_status=?,
    health_checked_at=?, health_last_success_at=? WHERE slug=? AND id=? AND published=1`);
  db.exec("BEGIN");
  try {
    let count = 0;
    for (const row of rows.values()) {
      count += update.run(Number(row.featured), row.mainlandAccessStatus, row.healthStatus,
        row.healthCheckedAt, row.healthLastSuccessAt, row.slug, row.id).changes;
    }
    db.exec("COMMIT");
    console.log(`Applied live ranking and status to ${count} resources.`);
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
