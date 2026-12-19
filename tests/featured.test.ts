import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/admin/featured/route";
import { PATCH } from "@/app/api/admin/featured/[id]/route";
import { createSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSiteBySlug, listSiteCards } from "@/lib/repositories/catalog";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: getCookie }) }));
const getCookie = vi.fn();
const origin = "https://aifamily.test";
const endpoint = `${origin}/api/admin/featured`;
const folder = mkdtempSync(join(tmpdir(), "aifamily-featured-"));
let token: string;

beforeAll(() => {
  vi.stubEnv("DATA_DIR", folder);
  vi.stubEnv("DATABASE_PATH", join(folder, "navigation.db"));
  vi.stubEnv("SESSION_SECRET", "featured-test-session-secret");
  const hash = "test-credential-version";
  getDb().prepare("INSERT INTO admins (id, username, password_hash) VALUES (1, 'admin', ?)").run(hash);
  token = createSession({ adminId: 1, username: "admin" }, hash);
  getDb().exec(`INSERT INTO categories (id, name, icon, color, enabled) VALUES
      (1, 'Test', 'book', '#001', 1), (2, 'Hidden', 'book', '#001', 0);
    WITH RECURSIVE ids(id) AS (SELECT 1 UNION ALL SELECT id + 1 FROM ids WHERE id < 25)
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, position, published, deleted_at)
      SELECT id, 'sample-' || id, '示例 ' || id, 'https://example.com/' || id, 'summary', 'about',
        CASE WHEN id >= 24 THEN 2 ELSE 1 END, id,
        CASE WHEN id = 22 THEN 0 ELSE 1 END, CASE WHEN id = 23 THEN CURRENT_TIMESTAMP END FROM ids;
    INSERT INTO site_extra_categories (site_id, category_id) VALUES (25, 1);
    UPDATE sites SET mainland_access_status = 'ACCESSIBLE' WHERE id = 1;
    UPDATE sites SET name_original = 'Special Name', mainland_access_status = 'PARTIAL',
      health_status = 'UP', health_consecutive_failures = 2 WHERE id = 2;
  `);
});

beforeEach(() => getCookie.mockReturnValue({ value: token }));

afterAll(() => {
  getDb().close();
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

function patch(id: string, featured: unknown, headers?: HeadersInit) {
  return PATCH(new Request(`${endpoint}/${id}`, {
    method: "PATCH", headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ featured }),
  }), { params: Promise.resolve({ id }) });
}

async function list(params = "") {
  const response = await GET(new Request(endpoint + params));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  return (await response.json()).data;
}

describe("后台编辑推荐", () => {
  it("拒绝未登录和跨站写入", async () => {
    getCookie.mockReturnValue(undefined);
    expect((await GET(new Request(endpoint))).status).toBe(401);
    expect((await patch("2", true)).status).toBe(401);
    getCookie.mockReturnValue({ value: token });
    expect((await patch("2", true, { Origin: "https://other.test" })).status).toBe(403);
  });

  it("每页最多 20 条，支持搜索，且只列出可公开资源", async () => {
    const first = await list();
    expect(first.items).toHaveLength(20);
    expect(first.nextAfter).toBe(20);
    expect((await list("?after=20")).items.map((site: { id: number }) => site.id)).toEqual([21, 25]);
    expect((await list("?q=SPECIAL%20NAME")).items).toMatchObject([{ slug: "sample-2", featured: false }]);
    expect((await list("?q=example.com%2F21")).items).toMatchObject([{ slug: "sample-21" }]);
    expect((await GET(new Request(endpoint + "?after=bad"))).status).toBe(400);
  });

  it("跳到末页沿用搜索条件，上一页回到第一页", async () => {
    const lastPage = await list("?page=last");
    expect(lastPage).toMatchObject({ page: 2, nextAfter: null });
    expect(lastPage.items.map((site: { id: number }) => site.id)).toEqual([21, 25]);
    expect(await list("?page=2")).toEqual(lastPage);
    expect(await list("?page=1")).toEqual(await list());
    expect(await list("?page=last&q=special%20name")).toMatchObject({ page: 1, nextAfter: null, items: [{ name: expect.any(String) }] });
    expect(await list("?page=last&q=no-such-site")).toMatchObject({ page: 1, nextAfter: null, items: [] });
    expect((await GET(new Request(endpoint + "?page=0"))).status).toBe(400);
  });

  it("设置与取消后，首页排序、卡片和详情都读取同一个值，不改动其他字段", async () => {
    for (const state of [true, false]) {
      const response = await patch("2", state);
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
      expect((await response.json()).data).toEqual({ id: 2, featured: state });
      expect(await getSiteBySlug("sample-2")).toMatchObject({ featured: state, position: 2,
        mainlandAccessStatus: "PARTIAL", healthStatus: "UP" });
      expect(getDb().prepare("SELECT health_consecutive_failures FROM sites WHERE id = 2").get())
        .toMatchObject({ health_consecutive_failures: 2 });
      const { items } = await listSiteCards({ sort: "curated", categoryId: 1 });
      expect(items.slice(0, 2).map(site => site.id)).toEqual(state ? [2, 1] : [1, 2]);
      expect(items.find(site => site.id === 2)?.featured).toBe(state);
    }
  });

  it("验证输入，并拒绝编辑下架、删除或隐藏资源", async () => {
    for (const id of ["22", "23", "24", "200"]) expect((await patch(id, true)).status).toBe(404);
    expect((await patch("-2", true)).status).toBe(400);
    expect((await patch("2", "true")).status).toBe(400);
    expect((await patch("2", "x".repeat(300))).status).toBe(413);
    expect((await patch("2", true, { "Content-Type": "text/plain" })).status).toBe(415);
    expect((await patch("25", true)).status).toBe(200);
  });
});
