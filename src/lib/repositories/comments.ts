import "server-only";

import { readAdminPageRows } from "./admin-pagination";

import { ApiError } from "@/lib/api-error";
import { signCommentValue } from "@/lib/auth";
import { checkChallenge, invalidChallenge } from "@/lib/comment-challenge";
import type { CommentPage, CommentStatus, PublicComment, ReviewAction, ReviewComment } from "@/lib/comment-types";
import { all, batch, one, sql } from "@/lib/data";
import { visibleMembership } from "@/lib/repositories/catalog";

const pageSize = 20;
const oneHour = 60 * 60 * 1000;

const publicSite = `SELECT s.id FROM sites s JOIN categories c ON c.id = s.category_id
  WHERE s.slug = ? AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`;

function siteNotFound() {
  return new ApiError(404, "SITE_NOT_FOUND", "没有找到这个网站");
}

function retrySeconds(earliest: number, window: number, now: number) {
  return Math.max(1, Math.ceil((earliest + window - now) / 1000));
}

interface CommentRow {
  id: number;
  name: string;
  body: string;
  status: CommentStatus;
  created_at: number;
  reviewed_at: number;
}

export async function reserveChallenge(slug: string | null, ipDigest: string, now = Date.now()) {
  // Only the standalone submission route passes null. Site routes always supply a slug.
  const target = slug === null ? "SELECT 1 WHERE ? IS NULL" : publicSite;
  const window = 300_000;
  const [, , , inserted, denied] = await batch([
    sql("DELETE FROM comment_challenge_requests WHERE requested_at <= ?", now - window),
    sql("DELETE FROM comment_challenges_used WHERE expires_at <= ?", now),
    sql("DELETE FROM comment_submissions WHERE submitted_at <= ?", now - oneHour),
    sql(`INSERT INTO comment_challenge_requests (ip_digest, requested_at)
      SELECT ?, ? WHERE EXISTS (${target}) AND
      (SELECT COUNT(*) FROM comment_challenge_requests WHERE ip_digest = ?) < 15`, ipDigest, now, slug, ipDigest),
    sql(`SELECT EXISTS (${target}) AS site_found,
      (SELECT MIN(requested_at) FROM comment_challenge_requests WHERE ip_digest = ?) AS earliest
      WHERE changes() = 0`, slug, ipDigest),
  ]);
  if (inserted.meta.changes) return;
  const reason = denied.results[0];
  if (!reason?.site_found) throw siteNotFound();
  const retryAfter = retrySeconds(Number(reason.earliest), window, now);
  throw new ApiError(429, "CHALLENGE_RATE_LIMIT", "验证码请求过于频繁，请稍后再试", { retryAfter });
}

export async function listPublicComments(slug: string, cursor: string | null): Promise<CommentPage<PublicComment>> {
  if (cursor !== null && !/^\d{13}:[1-9]\d{0,14}$/.test(cursor)) {
    throw new ApiError(400, "INVALID_CURSOR", "留言分页参数无效");
  }
  const [reviewedAt, id] = cursor?.split(":").map(Number) ?? [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
  const [site, result] = await batch([
    sql(publicSite, slug),
    sql(`SELECT id, name, body, reviewed_at FROM resource_comments
      WHERE site_id = (${publicSite}) AND status = 'APPROVED' AND (reviewed_at, id) < (?, ?)
      ORDER BY reviewed_at DESC, id DESC LIMIT ?`, slug, reviewedAt, id, pageSize + 1),
  ]);
  if (!site.results.length) throw siteNotFound();
  const rows = result.results as unknown as CommentRow[];
  const items = rows.slice(0, pageSize).map((row) => ({
    id: row.id, name: row.name, body: row.body, publishedAt: new Date(row.reviewed_at).toISOString(),
  }));
  const last = rows[pageSize - 1];
  return { items, nextCursor: rows.length > pageSize ? `${last.reviewed_at}:${last.id}` : null };
}

export async function submitComment(slug: string, ipDigest: string, input: {
  name: string;
  body: string;
  challengeToken: string;
  challengeAnswer: string;
}, now = Date.now()) {
  const challenge = checkChallenge(input.challengeToken, input.challengeAnswer, slug, ipDigest, now);
  const body = input.body.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  const bodyDigest = signCommentValue("body", body);
  const recent = "SELECT submitted_at, body_digest FROM comment_submissions WHERE ip_digest = ?";
  const [site, , , quota, used, inserted] = await batch([
    sql(publicSite, slug),
    sql("DELETE FROM comment_submissions WHERE submitted_at <= ?", now - oneHour),
    sql("DELETE FROM comment_challenges_used WHERE expires_at <= ?", now),
    sql(`${recent} ORDER BY submitted_at LIMIT 3`, ipDigest),
    sql(`INSERT OR IGNORE INTO comment_challenges_used (nonce, expires_at)
      SELECT ?, ? WHERE ? IS NOT NULL AND EXISTS (${publicSite}) AND (SELECT COUNT(*) FROM (${recent})) < 3`,
      challenge?.nonce ?? null, challenge?.expiresAt ?? null, challenge?.nonce ?? null, slug, ipDigest),
    // changes() refers to the preceding statement in this atomic batch.
    sql(`INSERT INTO resource_comments (site_id, name, body, created_at)
      SELECT (${publicSite}), ?, ?, ? WHERE changes() = 1 AND ? = 1
      AND NOT EXISTS (SELECT 1 FROM (${recent}) WHERE body_digest = ?)`,
      slug, input.name, input.body, now, Number(!!challenge?.correct), ipDigest, bodyDigest),
    sql("INSERT INTO comment_submissions (ip_digest, submitted_at, body_digest) SELECT ?, ?, ? WHERE changes() = 1", ipDigest, now, bodyDigest),
  ]);
  if (!site.results.length) throw siteNotFound();
  if (quota.results.length >= 3) {
    const retryAfter = retrySeconds(Number(quota.results[0].submitted_at), oneHour, now);
    throw new ApiError(429, "COMMENT_RATE_LIMIT", "每小时最多留言 3 次，请稍后再试", { retryAfter });
  }
  if (!used.meta.changes || !challenge?.correct) throw invalidChallenge();
  if (!inserted.meta.changes) throw new ApiError(409, "DUPLICATE_COMMENT", "这条留言已提交，请勿重复发送");
  return { status: "PENDING" as const };
}

export async function listReviewComments(status: CommentStatus, cursor: number | null, requestedPage?: number | "last"): Promise<CommentPage<ReviewComment> & { page: number }> {
  const selection = sql(`
    SELECT c.id, c.name, c.body, c.status, c.created_at, s.slug, s.name_zh
    FROM resource_comments c JOIN sites s ON s.id = c.site_id
    WHERE c.status = ? AND c.id < ?
  `, status, cursor ?? Number.MAX_SAFE_INTEGER);
  const { rows, page } = await readAdminPageRows<CommentRow & { slug: string; name_zh: string }>(selection, pageSize, requestedPage, "DESC");
  return {
    page,
    items: rows.slice(0, pageSize).map((row) => ({
      id: row.id, name: row.name, body: row.body, status: row.status, createdAt: new Date(row.created_at).toISOString(),
      site: { slug: row.slug, name: row.name_zh },
    })),
    nextCursor: rows.length > pageSize ? String(rows[pageSize - 1].id) : null,
  };
}

export async function reviewComment(id: number, action: ReviewAction) {
  const status = action === "approve" ? "APPROVED" : "REJECTED";
  const [updated] = await batch([sql(`
    UPDATE resource_comments SET status = ?, reviewed_at = ?
    WHERE id = ? AND (status = 'PENDING' OR (status = 'APPROVED' AND ? = 'REJECTED'))
  `, status, Date.now(), id, status)]);
  if (!updated.meta.changes) {
    if (!await one(sql("SELECT 1 FROM resource_comments WHERE id = ?", id))) {
      throw new ApiError(404, "COMMENT_NOT_FOUND", "没有找到这条留言");
    }
    throw new ApiError(409, "COMMENT_ALREADY_REVIEWED", "这条留言的状态已变化，请刷新审核列表");
  }
  return { status };
}
