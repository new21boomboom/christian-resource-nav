import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkSiteAvailability, isSuccessfulStatus, listAutomaticCheckIds } from "@/lib/availability";
import { exportData, importData } from "@/lib/backup";
import { getDb } from "@/lib/db";
import { checkIntervalMs, initialCheckDelayMs, scheduleChecks } from "@/lib/health-schedule";
import { getSiteById, listSites } from "@/lib/repositories/catalog";
import { updateSite } from "@/lib/repositories/admin";
import { updateManualHealth } from "@/lib/repositories/mainland-access";

beforeAll(() => {
  const fixtureDir = mkdtempSync(join(tmpdir(), "nav-health-"));
  const database = join(fixtureDir, "navigation.db");
  using old = new DatabaseSync(database);
  old.exec(readFileSync("db/migrations/0001_initial.sql", "utf8"));
  old.exec(`
    CREATE TABLE schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    INSERT INTO schema_migrations (name) VALUES ('0001_initial.sql');
    INSERT INTO categories (id, name, icon, color, enabled) VALUES (9001, 'Active', 'book', '#001', 1), (9002, 'Hidden', 'book', '#001', 0);
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, availability_status, availability_note, availability_checked_at, published, deleted_at) VALUES
      (1, 'one', 'one', 'https://example.com', 'summary', 'about', 9001, 'DIRECT', 'note', '2026-12-01T01:00:00.000Z', 1, NULL),
      (2, 'two', 'two', 'https://example.com', 'summary', 'about', 9001, 'BLOCKED', '', NULL, 0, NULL),
      (3, 'three', 'three', 'https://example.com', 'summary', 'about', 9001, 'PARTIAL', 'partial', NULL, 0, '2026-12-01'),
      (4, 'four', 'four', 'https://example.com', 'summary', 'about', 9002, 'UNSTABLE', '', NULL, 1, NULL);
  `);
  vi.stubEnv("DATA_DIR", fixtureDir);
  vi.stubEnv("DATABASE_PATH", database);
});

afterAll(() => vi.unstubAllEnvs());

const result = (httpStatus: number) => async () => ({ httpStatus, durationMs: 20, errorMessage: null, finalUrl: "https://example.com/" });
const noResponse = async () => ({ httpStatus: null, durationMs: 8_000, errorMessage: "网络探测超时", finalUrl: null });

describe("网站可用性数据库流程", () => {
  it("保留人工信息，兼容旧链接和旧版本备份，自动任务仅选前台可见站点", async () => {
    expect(await getSiteById(1)).toMatchObject({ mainlandAccessStatus: "ACCESSIBLE", mainlandAccessCheckedAt: "2026-12-01T01:00:00.000Z", mainlandAccessNote: "note", healthStatus: "UNKNOWN" });
    expect((await getSiteById(2))?.mainlandAccessStatus).toBe("INACCESSIBLE");
    expect(await getSiteById(3)).toMatchObject({ mainlandAccessStatus: "PARTIAL", mainlandAccessNote: "partial" });
    expect((await getSiteById(4))?.mainlandAccessStatus).toBe("UNTESTED");
    expect(listAutomaticCheckIds()).toEqual([1]);
    expect((await listSites({ mainlandAccess: "ACCESSIBLE" })).items.map(({ id }) => id)).toEqual([1]);
    expect((await listSites({ availability: "DIRECT" })).items.map(({ id }) => id)).toEqual([1]);
    const backup = await exportData();
    for (const row of backup.tables.sites) delete row.mainland_access_status;
    await importData(backup);
    expect((await getSiteById(3))?.mainlandAccessStatus).toBe("PARTIAL");
    expect((await getSiteById(1))?.mainlandAccessStatus).toBe("ACCESSIBLE");
  });

  it("自动连续三次失败变红，手动失败不影响公开状态，成功立即恢复", async () => {
    const initialFailure = await checkSiteAvailability(1, "AUTO", noResponse);
    expect(initialFailure).toMatchObject({ healthStatus: "UNKNOWN", healthConsecutiveFailures: 1 });
    const first = await checkSiteAvailability(1, "AUTO", result(503));
    expect(first).toMatchObject({ healthStatus: "UP", healthConsecutiveFailures: 0 });
    for (const count of [1, 2]) {
      expect(await checkSiteAvailability(1, "AUTO", noResponse)).toMatchObject({ healthStatus: "UP", healthLastSuccessAt: first.checkedAt, healthConsecutiveFailures: count });
    }
    const before = await getSiteById(1);
    expect(await checkSiteAvailability(1, "MANUAL", noResponse)).toMatchObject({ success: false, healthStatus: "UP", healthConsecutiveFailures: 2 });
    expect(await getSiteById(1)).toEqual(before);
    expect(await checkSiteAvailability(1, "AUTO", noResponse)).toMatchObject({ healthStatus: "DOWN", healthConsecutiveFailures: 3 });
    expect(await checkSiteAvailability(1, "MANUAL", result(403))).toMatchObject({ success: true, healthStatus: "UP", healthConsecutiveFailures: 0 });
    expect(await getSiteById(1)).toMatchObject({ mainlandAccessStatus: "ACCESSIBLE", mainlandAccessNote: "note", healthStatus: "UP" });
    const history = getDb().prepare("SELECT COUNT(*) AS count FROM availability_checks").get();
    expect(history?.count).toBe(0);
  });

  it("后台人工在线状态优先，切回自动后恢复最近结果", async () => {
    await checkSiteAvailability(1, "AUTO", result(200));
    await updateManualHealth(1, "DOWN");
    await checkSiteAvailability(1, "AUTO", result(200));
    expect((await listSites()).items.find(({ id }) => id === 1)?.healthStatus).toBe("DOWN");
    expect((await getSiteById(1))?.healthStatus).toBe("DOWN");
    await updateManualHealth(1, "AUTO");
    expect((await listSites()).items.find(({ id }) => id === 1)?.healthStatus).toBe("UP");
    expect((await getSiteById(1))?.healthStatus).toBe("UP");
  });

  it("同站不并行探测，编辑网址后丢弃旧地址结果", async () => {
    let finish!: (value: Awaited<ReturnType<ReturnType<typeof result>>>) => void;
    const pending = checkSiteAvailability(1, "AUTO", () => new Promise((resolve) => { finish = resolve; }));
    await expect(checkSiteAvailability(1, "MANUAL", result(200))).rejects.toMatchObject({ code: "CHECK_IN_PROGRESS" });
    await updateSite(1, { nameZh: "one", url: "https://example.org", shortDescription: "sample", description: "sample", categoryId: 9001, tagIds: [], mainlandAccessStatus: "ACCESSIBLE", mainlandAccessNote: "note" });
    finish(await result(200)());
    await expect(pending).rejects.toMatchObject({ code: "SITE_CHANGED" });
    expect(await getSiteById(1)).toMatchObject({ healthStatus: "UNKNOWN", healthLastSuccessAt: null, healthConsecutiveFailures: 0 });
  });
});

it.each([[0, false], [103, true], [200, true], [301, true], [403, true], [404, true], [429, true], [503, true], [null, false]])("HTTP %s 成功判定为 %s", (status, success) => {
  expect(isSuccessfulStatus(status)).toBe(success);
});

it("启动延迟后探测，每 24 小时一次且不会重入", async () => {
  expect(checkIntervalMs).toBe(24 * 60 * 60 * 1000);
  vi.useFakeTimers();
  let finish!: () => void;
  const run = vi.fn().mockImplementationOnce(() => new Promise<void>((resolve) => { finish = resolve; })).mockResolvedValue(undefined);
  const stop = scheduleChecks(run, vi.fn());
  try {
    await vi.advanceTimersByTimeAsync(initialCheckDelayMs - 1);
    expect(run).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1 + checkIntervalMs);
    expect(run).toHaveBeenCalledTimes(1);
    finish();
    await vi.advanceTimersByTimeAsync(checkIntervalMs);
    expect(run).toHaveBeenCalledTimes(2);
  } finally {
    stop();
    vi.useRealTimers();
  }
});
