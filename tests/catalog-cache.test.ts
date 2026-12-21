import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { ExecutionContext } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogPageSize, homeSiteListParams, parseSiteListParams } from "@/lib/site-list-params";
import { createWorker, type WorkerEnv } from "@/lib/worker-handler";

const migration = readFileSync(new URL("../db/migrations/0023_catalog_cache_revision.sql", import.meta.url), "utf8");

describe("public catalog cache", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("invalidates revisions in the same transaction as a catalog edit, but not for routine probes", () => {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(readFileSync(new URL("../db/migrations/0001_initial.sql", import.meta.url), "utf8"));
      for (const name of ["0003_website_health", "0004_resource_categories", "0005_resource_image"]) {
        db.exec(readFileSync(new URL(`../db/migrations/${name}.sql`, import.meta.url), "utf8"));
      }
      db.exec(migration);
      db.exec(migration);
      db.exec(`INSERT INTO categories (id, name, icon, color) VALUES (1, 'Test', 'book', '#000');
        INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id)
        VALUES (1, 'site', 'Test', 'https://example.com', 'short', 'long', 1);`);
      const revision = () => db.prepare("SELECT revision FROM catalog_cache_revision WHERE id = 1").get()?.revision;
      expect(revision()).toBe(1);
      db.exec("UPDATE sites SET health_status = 'UP' WHERE id = 1");
      expect(revision()).toBe(1);
      db.exec("UPDATE sites SET featured = 1 WHERE id = 1");
      db.exec("UPDATE sites SET mainland_access_status = 'ACCESSIBLE' WHERE id = 1");
      expect(revision()).toBe(3);
      db.exec("BEGIN; UPDATE sites SET published = 0 WHERE id = 1; ROLLBACK;");
      expect(revision()).toBe(3);
      db.exec("DELETE FROM sites WHERE id = 1");
      expect(revision()).toBe(4);
    } finally {
      db.close();
    }
  });

  it("uses a short, versioned cache, preserves pagination and bypasses fresh and private requests", async () => {
    let revision = 0;
    const entries = new Map<string, Response>();
    vi.stubGlobal("caches", { default: {
      match: async (key: Request) => entries.get(key.url)?.clone(),
      put: async (key: Request, response: Response) => { entries.set(key.url, response); },
    } });
    const revisionQuery = vi.fn(() => ({ all: async () => ({ results: [{ revision }] }) }));
    const env = { DB: { prepare: revisionQuery } } as unknown as WorkerEnv;
    const ctx = { waitUntil: () => undefined } as unknown as ExecutionContext;
    const fetchApp = vi.fn(async (request: Request) => {
      const { searchParams } = new URL(request.url);
      return Response.json({ revision, page: Number(searchParams.get("page")) || 1 }, {
        headers: { "Cloudflare-CDN-Cache-Control": "public, max-age=45" },
      });
    });
    const worker = createWorker(fetchApp);
    const get = (path: string) => worker.fetch(new Request(`https://aifamily.test${path}`), env, ctx);
    const list = "/api/v1/sites?view=cards&pageSize=24";
    expect(await (await get(list)).json()).toEqual({ revision: 0, page: 1 });
    await get("/api/v1/sites?pageSize=24&view=cards");
    expect(fetchApp).toHaveBeenCalledTimes(1);
    expect(entries.values().next().value?.headers.get("Cache-Control")).toBe("public, max-age=45");
    expect(await (await get(list + "&page=2")).json()).toEqual({ revision: 0, page: 2 });
    revision++;
    expect(await (await get(list)).json()).toEqual({ revision: 1, page: 1 });
    const cacheSize = entries.size;
    const revisionsRead = revisionQuery.mock.calls.length;
    for (const path of [list + "&fresh=1", list + "&q=bible", list + "&sort=checked", "/sites/test", "/api/v1/sites/test/comments", "/api/admin/comments"]) {
      expect((await get(path)).headers.get("Cache-Control")).toBe("private, no-store");
    }
    expect(entries.size).toBe(cacheSize);
    expect(revisionQuery).toHaveBeenCalledTimes(revisionsRead);
  });

  it("uses 24 cards for the home view without changing the public API default", () => {
    const params = homeSiteListParams(new URLSearchParams("category=4"), "en");
    expect(catalogPageSize).toBe(24);
    expect(parseSiteListParams(params)).toMatchObject({ categoryId: 4, locale: "en", page: 1, pageSize: 24 });
    expect(parseSiteListParams(new URLSearchParams()).pageSize).toBeUndefined();
  });
});
