import "server-only";
import { ApiError } from "@/lib/api-error";
import { signCommentValue } from "@/lib/auth";
import { checkChallenge, invalidChallenge } from "@/lib/comment-challenge";
import { batch, sql } from "@/lib/data";
import type { CommentStatus, ReviewAction } from "@/lib/comment-types";
import { readAdminPageRows } from "./admin-pagination";

export const scope = "/suggestions";
// A separate digest namespace keeps the rolling quota independent of comments.
export const suggestionVisitor = (digest: string) => signCommentValue("ip", scope + digest);
const windowMs = 60 * 60_000;
const batchLimit = 3;
type Input = { items: { name: string; url: string; body: string }[]; challengeToken: string; challengeAnswer: string };

export async function submitSuggestion(ip: string, input: Input, now = Date.now()) {
  const challenge = checkChallenge(input.challengeToken, input.challengeAnswer, scope, ip, now);
  const recent = "SELECT submitted_at FROM comment_submissions WHERE ip_digest = ? AND submitted_at > ? AND body_digest = 'suggestion-batch'";
  const cutoff = now - windowMs;
  // Only record a batch when the preceding insert added at least one new website.
  const [, , quota, used, saved] = await batch([
    sql("DELETE FROM comment_submissions WHERE ip_digest = ? AND submitted_at <= ?", ip, cutoff),
    sql("DELETE FROM comment_challenges_used WHERE expires_at <= ?", now),
    sql(`${recent} ORDER BY submitted_at LIMIT ?`, ip, cutoff, batchLimit),
    sql(`INSERT OR IGNORE INTO comment_challenges_used (nonce, expires_at)
      SELECT ?, ? WHERE ? IS NOT NULL AND (SELECT COUNT(*) FROM (${recent})) < ?`,
      challenge?.nonce ?? null, challenge?.expiresAt ?? null, challenge?.nonce ?? null, ip, cutoff, batchLimit),
    sql(`INSERT OR IGNORE INTO resource_suggestions(name,url,body,created_at)
      SELECT value->>'$.name', value->>'$.url', value->>'$.body', ? FROM json_each(?)
      WHERE changes() = 1 AND ? = 1`, now, JSON.stringify(input.items), Number(!!challenge?.correct)),
    sql(`INSERT INTO comment_submissions(ip_digest,submitted_at,body_digest)
      SELECT ?,?,'suggestion-batch' WHERE changes() > 0`, ip, now),
  ]);
  if (quota.results.length >= batchLimit) {
    const retryAfter = Math.max(1, Math.ceil((Number(quota.results[0].submitted_at) + windowMs - now) / 1000));
    throw new ApiError(429, "SUGGESTION_RATE_LIMIT", "每个 IP 每小时最多提交 3 批，请稍后再试", { retryAfter });
  }
  if (!used.meta.changes || !challenge?.correct) throw invalidChallenge();
  if (!saved.meta.changes) throw new ApiError(409, "DUPLICATE_SUGGESTION", "该网址正在审核中");
  return { status: "PENDING", accepted: saved.meta.changes, skipped: input.items.length - saved.meta.changes };
}

export async function listSuggestions(status: CommentStatus, requestedPage?: number | "last") {
  const { rows, page } = await readAdminPageRows<{id:number;name:string;url:string;body:string;created_at:number}>(
    sql("SELECT id,name,url,body,created_at FROM resource_suggestions WHERE status = ?", status), 20, requestedPage, "DESC");
  return { page, nextCursor: rows.length > 20 ? String(rows[19].id) : null,
    items: rows.slice(0,20).map(({created_at,...item}) => ({...item, status, createdAt: new Date(created_at).toISOString()})) };
}

export async function reviewSuggestion(id: number, action: ReviewAction) {
  const status = action === "approve" ? "APPROVED" : "REJECTED";
  const [result] = await batch([sql(`UPDATE resource_suggestions SET status=?, reviewed_at=?
    WHERE id=? AND status='PENDING'`, status, Date.now(), id)]);
  if (!result.meta.changes) throw new ApiError(409, "ALREADY_REVIEWED", "投稿状态已变化，请刷新列表");
  return { status };
}
