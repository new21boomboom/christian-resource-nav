import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/admin/mainland-access/route";
import { PATCH } from "@/app/api/admin/mainland-access/[id]/route";
import { getDb } from "@/lib/db";
import { getSiteBySlug, listSiteCards } from "@/lib/repositories/catalog";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: getCookie }) }));
const getCookie = vi.fn();
const origin = "https://aifamily.test";
const endpoint = `${origin}/api/admin/mainland-access`;
const folder = mkdtempSync(join(tmpdir(), "aifamily-mainland-"));
let token: string;

beforeAll(async () => {
  vi.stubEnv("DATA_DIR", folder);
  vi.stubEnv("DATABASE_PATH", join(folder, "navigation.db"));
  vi.stubEnv("SESSION_SECRET", "mainland-state-test-secret");
  const { createSession } = await import("@/lib/auth");
  const hash = "test-credential-version";
  getDb().prepare("INSERT INTO admins (id, username, password_hash) VALUES (1, 'admin', ?)").run(hash);
  token = createSession({ adminId: 1, username: "admin" }, hash);
  getDb().exec(`INSERT INTO categories (id, name, icon, color) VALUES (1, 'Test', 'book', '#001');
    WITH RECURSIVE ids(id) AS (SELECT 1 UNION ALL SELECT id + 1 FROM ids WHERE id < 24)
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, published, deleted_at)
      SELECT id, 'sample-' || id, '示例 ' || id, 'https://example.com/' || id, 'summary', 'about', 1, 1,
        CASE WHEN id = 24 THEN CURRENT_TIMESTAMP END FROM ids;
    UPDATE sites SET name_original = 'Special Name', availability_note = '已有备注',
      health_status = 'UP', health_last_success_at = '2026-01-01T00:00:00.000Z', health_consecutive_failures = 2 WHERE id = 1;
  `);
});

beforeEach(() => getCookie.mockReturnValue({ value: token }));

afterAll(() => {
  getDb().close();
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

function patch(id: string, status: unknown, headers?: HeadersInit) {
  return PATCH(new Request(`${endpoint}/${id}`, {
    method: "PATCH", headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ status }),
  }), { params: Promise.resolve({ id }) });
}

async function list(params = "") {
  const response = await GET(new Request(`${endpoint}${params}`));
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(response.status).toBe(200);
  return (await response.json()).data;
}

describe("后台大陆直连状态", () => {
  it("拒绝未登录、无效会话和跨站写入", async () => {
    getCookie.mockReturnValue(undefined);
    expect((await GET(new Request(endpoint))).status).toBe(401);
    expect((await patch("1", "ACCESSIBLE")).status).toBe(401);
    getCookie.mockReturnValue({ value: `${token}invalid` });
    expect((await patch("1", "ACCESSIBLE")).status).toBe(401);
    getCookie.mockReturnValue({ value: token });
    expect((await patch("1", "ACCESSIBLE", { Origin: "https://different.test" })).status).toBe(403);
  });

  it("每页最多 20 条，按名称或网址查询，忽略删除的资源", async () => {
    const first = await list();
    expect(first.items.map((item: { id: number }) => item.id)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(first.nextAfter).toBe(20);
    expect((await list("?after=20")).items.map((item: { id: number }) => item.id)).toEqual([21, 22, 23]);
    expect((await list("?q=SPECIAL%20Name")).items[0].slug).toBe("sample-1");
    expect((await list("?q=example.com%2F23")).items[0].slug).toBe("sample-23");
    expect((await list("?q=example.com%2F24")).items).toEqual([]);
    expect((await GET(new Request(`${endpoint}?after=bad`))).status).toBe(400);
  });

  it("跳到末页沿用搜索条件，上一页回到第一页", async () => {
    const lastPage = await list("?page=last");
    expect(lastPage).toMatchObject({ page: 2, nextAfter: null });
    expect(lastPage.items.map((site: { id: number }) => site.id)).toEqual([21, 22, 23]);
    expect(await list("?page=2")).toEqual(lastPage);
    expect(await list("?page=1")).toEqual(await list());
    expect(await list("?page=last&q=special%20name")).toMatchObject({ page: 1, nextAfter: null, items: [{ name: expect.any(String) }] });
    expect(await list("?page=last&q=no-such-site")).toMatchObject({ page: 1, nextAfter: null, items: [] });
    expect((await GET(new Request(endpoint + "?page=0"))).status).toBe(400);
  });

  it("只更新直连字段，详情、卡片和筛选读取同一状态", async () => {
    const expected = { ACCESSIBLE: "DIRECT", PARTIAL: "PARTIAL", INACCESSIBLE: "BLOCKED", UNTESTED: "UNTESTED" } as const;
    for (const [status, legacy] of Object.entries(expected)) {
      const response = await patch("1", status);
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
      const { data } = await response.json();
      expect(data.status).toBe(status);
      if (status === "UNTESTED") expect(data.checkedAt).toBeNull();
      else expect(new Date(data.checkedAt).toISOString()).toBe(data.checkedAt);
      expect(await getSiteBySlug("sample-1")).toMatchObject({
        mainlandAccessStatus: status, mainlandAccessCheckedAt: data.checkedAt, availabilityStatus: legacy,
        healthStatus: "UP", healthLastSuccessAt: "2026-01-01T00:00:00.000Z", mainlandAccessNote: "已有备注",
      });
      expect((await listSiteCards({ pageSize: 24 })).items.find((site) => site.id === 1)?.mainlandAccessStatus).toBe(status);
      const filtered = (await listSiteCards({ mainlandAccess: "ACCESSIBLE" })).items.some((site) => site.id === 1);
      expect(filtered).toBe(status === "ACCESSIBLE");
    }
    expect(getDb().prepare("SELECT health_consecutive_failures FROM sites WHERE id = 1").get()).toMatchObject({ health_consecutive_failures: 2 });
  });

  it("拒绝不存在或已删除的资源、非法状态与超长请求", async () => {
    expect((await patch("24", "ACCESSIBLE")).status).toBe(404);
    expect((await patch("25", "ACCESSIBLE")).status).toBe(404);
    expect((await patch("-1", "ACCESSIBLE")).status).toBe(400);
    expect((await patch("1", "OTHER")).status).toBe(400);
    expect((await patch("1", "ACCESSIBLE", { "Content-Type": "text/plain" })).status).toBe(415);
    expect((await patch("1", "x".repeat(300))).status).toBe(413);
  });
});
