import "server-only";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { captchaPng } from "@/lib/captcha-png";
import { ApiError } from "@/lib/api-error";
import { signCommentValue } from "@/lib/auth";
import type { CommentChallenge } from "@/lib/comment-types";

const lifetime = 5 * 60 * 1000;
function answerFor(nonce: string) {
  const digest = Buffer.from(signCommentValue("captcha-answer", nonce), "base64url");
  return String(digest.readUInt32BE() % 1_000_000).padStart(6, "0");
}

function challengeSignature(slug: string, ipDigest: string, nonce: string, expiresAt: number) {
  return signCommentValue("captcha-token", JSON.stringify([slug, ipDigest, nonce, expiresAt]));
}

export function invalidChallenge() {
  return new ApiError(400, "INVALID_CHALLENGE", "验证码错误、已使用或已过期，请输入新的验证码");
}

export async function issueChallenge(slug: string, ipDigest: string, now = Date.now()): Promise<CommentChallenge> {
  const nonce = randomBytes(16).toString("hex");
  const expiresAt = now + lifetime;
  const signature = challengeSignature(slug, ipDigest, nonce, expiresAt);
  const image = captchaPng(answerFor(nonce));
  return { token: `${nonce}.${expiresAt}.${signature}`, image: `data:image/png;base64,${image.toString("base64")}` };
}

export function checkChallenge(token: string, answer: string, slug: string, ipDigest: string, now: number) {
  const [nonce, expiry, signature, extra] = token.split(".");
  if (extra !== undefined || !/^[a-f0-9]{32}$/.test(nonce) || !/^\d{13}$/.test(expiry) || !/^[\w-]{43}$/.test(signature)) return null;
  const expiresAt = Number(expiry);
  if (expiresAt <= now || expiresAt > now + lifetime) return null;
  const expected = challengeSignature(slug, ipDigest, nonce, expiresAt);
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return { nonce, expiresAt, correct: answerFor(nonce) === answer };
}
