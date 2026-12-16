import { scope, submitSuggestion, suggestionVisitor, listSuggestions, reviewSuggestion } from "@/lib/repositories/suggestions";
import { createHmac } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { exportData, importData } from "@/lib/backup";
import { checkChallenge, issueChallenge } from "@/lib/comment-challenge";
import { getDb } from "@/lib/db";
import { listPublicComments, listReviewComments, reserveChallenge, reviewComment, submitComment } from "@/lib/repositories/comments";

const secret = "unit-test-secret-for-comment-requests";
const now = Date.parse("2026-12-04T12:00:00Z");
const hour = 60 * 60 * 1000;
const globalDb = globalThis as typeof globalThis & { __christianNavDb?: ReturnType<typeof getDb> };

function reopenDatabase() {
  getDb().close();
  delete globalDb.__christianNavDb;
}

beforeAll(() => {
  const folder = mkdtempSync(join(tmpdir(), "nav-comments-"));
  vi.stubEnv("DATA_DIR", folder);
  vi.stubEnv("DATABASE_PATH", join(folder, "navigation.db"));
  vi.stubEnv("SESSION_SECRET", secret);
  getDb().exec(`
    INSERT INTO categories (id, name, icon, color) VALUES (1, 'Test', 'book', '#001');
    INSERT INTO sites (id, slug, name_zh, url, short_description, description, category_id, published) VALUES
      (1, 'first', 'First', 'https://example.com', 'summary', 'about', 1, 1),
      (2, 'second', 'Second', 'https://example.org', 'summary', 'about', 1, 1),
      (3, 'unpublished', 'Third', 'https://example.net', 'summary', 'about', 1, 0);
  `);
});

beforeEach(() => getDb().exec(`
  DELETE FROM resource_comments;
  DELETE FROM comment_submissions;
  DELETE FROM comment_challenges_used;
  DELETE FROM comment_challenge_requests;
`));

afterAll(() => {
  reopenDatabase();
  vi.unstubAllEnvs();
});

async function form(slug: string, ip: string, body: string, timestamp = now) {
  const { token } = await issueChallenge(slug, ip, timestamp);
  const nonce = token.split(".")[0];
  const hash = createHmac("sha256", secret).update(`comments:captcha-answer:${nonce}`).digest();
  return { name: "访客", body, challengeToken: token, challengeAnswer: String(hash.readUInt32BE() % 1_000_000).padStart(6, "0") };
}

describe("资源留言", () => {
  it("按审核状态从最新一页跳到最旧一页", async () => {
    getDb().exec(`WITH RECURSIVE ids(id) AS (SELECT 1 UNION ALL SELECT id + 1 FROM ids WHERE id < 42)
      INSERT INTO resource_comments (id, site_id, name, body, status, created_at)
      SELECT id, 1, '访客', '测试', CASE WHEN id = 42 THEN 'REJECTED' ELSE 'PENDING' END, id FROM ids`);
    expect((await listReviewComments("PENDING", null, 1)).items.map(({ id }) => id)).toEqual(Array.from({ length: 20 }, (_, i) => 41 - i));
    expect(await listReviewComments("PENDING", null, "last")).toMatchObject({ page: 3, items: [{ id: 1 }], nextCursor: null });
    expect(await listReviewComments("REJECTED", null, "last")).toMatchObject({ page: 1, items: [{ id: 42 }], nextCursor: null });
  });

  it("同一个 IP 在不同资源共享滚动额度，重新连接数据库和拒绝留言后仍保留额度", async () => {
    const ip = "one-address";
    for (const [slug, body] of [["first", "甲"], ["second", "乙"], ["first", "丙"]]) {
      expect(await submitComment(slug, ip, await form(slug, ip, body), now)).toEqual({ status: "PENDING" });
    }
    await reviewComment((await listReviewComments("PENDING", null)).items[0].id, "reject");
    reopenDatabase();
    const later = now + hour - 1000;
    const next = await form("second", ip, "丁", later);
    await expect(submitComment("second", ip, next, later)).rejects.toMatchObject(expect.objectContaining({ code: "COMMENT_RATE_LIMIT", details: { retryAfter: 1 } }));
    expect((await submitComment("second", ip, next, now + hour)).status).toBe("PENDING");
    expect((await submitComment("first", "different-address", await form("first", "different-address", "甲", now + hour), now + hour)).status).toBe("PENDING");
  });

  it("验证码绑定资源与访客，过期、答错或使用后失效，重复留言不占用提交名额", async () => {
    const ip = "one-address";
    const draft = await form("first", ip, "正文 ABC");
    await expect(submitComment("second", ip, draft, now)).rejects.toMatchObject(expect.objectContaining({ code: "INVALID_CHALLENGE" }));
    await expect(submitComment("first", "someone-else", draft, now)).rejects.toMatchObject(expect.objectContaining({ code: "INVALID_CHALLENGE" }));
    expect(checkChallenge(draft.challengeToken, draft.challengeAnswer, "first", ip, now + 300000)).toBeNull();
    const wrong = draft.challengeAnswer === "123456" ? "654321" : "123456";
    await expect(submitComment("first", ip, { ...draft, challengeAnswer: wrong }, now)).rejects.toMatchObject(expect.objectContaining({ code: "INVALID_CHALLENGE" }));
    await expect(submitComment("first", ip, draft, now)).rejects.toMatchObject(expect.objectContaining({ code: "INVALID_CHALLENGE" }));
    expect((await submitComment("first", ip, await form("first", ip, "正文 ABC"), now)).status).toBe("PENDING");
    const duplicate = await form("second", ip, "正文   ＡＢＣ");
    await expect(submitComment("second", ip, duplicate, now)).rejects.toMatchObject(expect.objectContaining({ code: "DUPLICATE_COMMENT" }));
    expect(getDb().prepare("SELECT COUNT(*) AS count FROM comment_submissions").get()?.count).toBe(1);
  });

  it("限制验证码请求频率，冷却后恢复", async () => {
    for (let i = 0; i < 15; i++) await reserveChallenge("first", "one-address", now);
    await expect(reserveChallenge("second", "one-address", now)).rejects.toMatchObject(expect.objectContaining({ code: "CHALLENGE_RATE_LIMIT" }));
    await expect(reserveChallenge("second", "one-address", now + 300000)).resolves.toBeUndefined();
  });

  it("仅公开审核通过的留言，按公开时间分页，撤下后消失，未发布资源无法读写", async () => {
    const db = getDb();
    const create = db.prepare("INSERT INTO resource_comments (site_id, name, body, created_at) VALUES (1, '访客', ?, ?)");
    const approved: number[] = [];
    for (let i = 0; i < 21; i++) {
      const id = Number(create.run(`第 ${i} 条`, now).lastInsertRowid);
      await reviewComment(id, "approve");
      approved.push(id);
    }
    create.run("待审", now);
    const rejected = Number(create.run("拒绝", now).lastInsertRowid);
    await reviewComment(rejected, "reject");
    const first = await listPublicComments("first", null);
    expect(first.items.map(({ id }) => id)).toEqual(approved.slice(1).reverse());
    expect((await listPublicComments("first", first.nextCursor)).items.map(({ id }) => id)).toEqual([approved[0]]);
    await reviewComment(approved[20], "reject");
    expect((await listPublicComments("first", null)).items.some(({ id }) => id === approved[20])).toBe(false);
    await expect(listPublicComments("unpublished", null)).rejects.toMatchObject(expect.objectContaining({ code: "SITE_NOT_FOUND" }));
    const draft = await form("unpublished", "one-address", "测试");
    await expect(submitComment("unpublished", "one-address", draft, now)).rejects.toMatchObject(expect.objectContaining({ code: "SITE_NOT_FOUND" }));
  });

  it("备份包含留言和审核结果，旧备份按 Slug 保留留言，新备份可恢复", async () => {
    await submitComment("first", "one-address", await form("first", "one-address", "保留内容"), now);
    const id = (await listReviewComments("PENDING", null)).items[0].id;
    await reviewComment(id, "approve");
    const backup = await exportData();
    expect(backup.tables.resource_comments).toMatchObject([{ id, site_slug: "first", status: "APPROVED" }]);
    expect(backup.tables).not.toHaveProperty("comment_submissions");
    const { resource_comments: comments, ...oldTables } = backup.tables;
    const updatedSites = oldTables.sites.map((site) => site.slug === "first" ? { ...site, id: 10 } : site);
    await importData({ ...backup, tables: { ...oldTables, sites: updatedSites } });
    expect((await listPublicComments("first", null)).items).toMatchObject([{ id, body: "保留内容" }]);
    await importData({ ...backup, tables: { ...backup.tables, resource_comments: [] } });
    expect((await listPublicComments("first", null)).items).toHaveLength(0);
    await importData({ ...backup, tables: { ...backup.tables, resource_comments: comments } });
    expect((await listPublicComments("first", null)).items).toMatchObject([{ id, body: "保留内容" }]);
  });
});


describe("资源投稿", () => {
  function ip() { return suggestionVisitor("visitor"); }
  async function suggestion(id: number, time = now) {
    return { ...await form(scope, ip(), "推荐理由", time), items: [{name:"资源",body:"推荐理由",url:`https://example.org/${id}`}] };
  }
  it("批量提交只计一次，重复网址跳过，独立审核与每小时三批限流", async () => {
    await reserveChallenge(null, ip(), now);
    const input = await suggestion(1);
    input.items = Array.from({length:12}, (_,i)=>({...input.items[0],url:`https://example.org/${i}`}));
    input.items.push(input.items[0]);
    await expect(submitSuggestion("other",input,now)).rejects.toMatchObject({code:"INVALID_CHALLENGE"});
    await expect(submitSuggestion(ip(),input,now)).resolves.toMatchObject({accepted:12,skipped:1});
    await expect(submitSuggestion(ip(),input,now)).rejects.toMatchObject({code:"INVALID_CHALLENGE"});
    await expect(submitSuggestion(ip(),await suggestion(1),now)).rejects.toMatchObject({code:"DUPLICATE_SUGGESTION"});
    const jobs = await Promise.all(Array.from({length:8},(_,i)=>suggestion(i+20)));
    const results = await Promise.allSettled(jobs.map(item=>submitSuggestion(ip(),item,now)));
    expect(results.filter(x=>x.status === "fulfilled")).toHaveLength(2);
    reopenDatabase();
    await expect(submitSuggestion(ip(),await suggestion(50),now)).rejects.toMatchObject({status:429,details:{retryAfter:3600}});
    await expect(submitSuggestion(ip(),await suggestion(50,now+hour-1),now+hour-1)).rejects.toMatchObject({status:429,details:{retryAfter:1}});
    await submitComment("first","visitor",await form("first","visitor","hello"),now);
    const queue = await listSuggestions("PENDING");
    expect(queue.items).toHaveLength(14);
    await reviewSuggestion(queue.items[0].id,"approve");
    await reviewSuggestion(queue.items[1].id,"reject");
    expect((await listSuggestions("APPROVED")).items).toHaveLength(1);
    expect((await listPublicComments("first",null)).items).toHaveLength(0);
    await submitSuggestion(ip(),await suggestion(50,now+hour),now+hour);
  });
});
