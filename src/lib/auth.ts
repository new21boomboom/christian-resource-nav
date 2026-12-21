import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { hashPassword, verifyPassword } from "@/lib/admin-password";
import { ApiError } from "@/lib/api";
import { sessionCookieName } from "@/lib/constants";
import { batch, one, sql } from "@/lib/data";

interface SessionPayload {
  adminId: number;
  username: string;
  expiresAt: number;
  credentialVersion: string;
}

function getSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.AIFAMILY_RUNTIME === "workers") throw new Error("SESSION_SECRET is required");
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(process.cwd(), "data");
  mkdirSync(dataDir, { recursive: true });
  const secretPath = path.join(dataDir, "session-secret");
  if (!existsSync(secretPath)) {
    writeFileSync(secretPath, randomBytes(48).toString("base64url"), {
      encoding: "utf8",
      mode: 0o600,
    });
  }
  return readFileSync(secretPath, "utf8").trim();
}

function sign(value: string, secret = getSecret()) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function signCommentValue(purpose: string, value: string) {
  return sign(`comments:${purpose}:${value}`, process.env.COMMENT_SIGNING_SECRET || getSecret());
}

export function hashAdminPassword(password: string) {
  if (process.env.AIFAMILY_RUNTIME === "workers" && !process.env.ADMIN_PASSWORD_PEPPER) {
    throw new Error("ADMIN_PASSWORD_PEPPER is required");
  }
  return hashPassword(password, process.env.ADMIN_PASSWORD_PEPPER);
}

export function verifyAdminPassword(password: string, stored: string) {
  return verifyPassword(password, stored, process.env.ADMIN_PASSWORD_PEPPER);
}

function sessionCredentialVersion(passwordHash: string) {
  return sign(`admin-credential:${passwordHash}`);
}

export function createSession(payload: Pick<SessionPayload, "adminId" | "username">, passwordHash: string) {
  const body: SessionPayload = {
    ...payload,
    credentialVersion: sessionCredentialVersion(passwordHash),
    expiresAt: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature, extra] = token.split(".");
  if (!encoded || !signature || extra !== undefined) return null;
  const expected = sign(encoded);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (!Number.isSafeInteger(payload.expiresAt) || payload.expiresAt <= Date.now() ||
        !Number.isSafeInteger(payload.adminId) || typeof payload.username !== "string" ||
        typeof payload.credentialVersion !== "string") return null;
    return payload;
  } catch {
    return null;
  }
}

async function getAdminSession() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(sessionCookieName)?.value);
  if (!session) return null;
  const admin = await one<{ password_hash: string }>(sql(
    "SELECT password_hash FROM admins WHERE id = ? AND username = ?", session.adminId, session.username,
  ));
  if (!admin || sessionCredentialVersion(admin.password_hash) !== session.credentialVersion) return null;
  return { session, passwordHash: admin.password_hash };
}

export async function getSession() {
  return (await getAdminSession())?.session ?? null;
}

export async function changeAdminPassword(currentPassword: string, newPassword: string) {
  const admin = await getAdminSession();
  if (!admin) throw new ApiError(401, "UNAUTHORIZED", "请先登录管理后台");

  const key = sign(`password-change:${admin.session.adminId}`);
  const now = Date.now();
  const [, allowed] = await batch([
    sql("DELETE FROM admin_login_attempts WHERE expires_at <= ?", now),
    sql(`INSERT INTO admin_login_attempts (ip_digest, attempt_count, expires_at) VALUES (?, 1, ?)
      ON CONFLICT(ip_digest) DO UPDATE SET attempt_count = attempt_count + 1
      WHERE attempt_count < 5`, key, now + 15 * 60 * 1000),
  ]);
  if (!allowed.meta.changes) throw new ApiError(429, "TOO_MANY_ATTEMPTS", "尝试次数过多，请稍后再试");
  if (!(await verifyAdminPassword(currentPassword, admin.passwordHash))) {
    throw new ApiError(403, "INVALID_CURRENT_PASSWORD", "当前密码不正确");
  }
  const newHash = await hashAdminPassword(newPassword);
  const [updated] = await batch([
    sql("UPDATE admins SET password_hash = ? WHERE id = ? AND password_hash = ?", newHash, admin.session.adminId, admin.passwordHash),
    sql("DELETE FROM admin_login_attempts WHERE ip_digest = ? AND changes() = 1", key),
  ]);
  if (!updated.meta.changes) throw new ApiError(409, "CREDENTIALS_CHANGED", "密码已被更改，请重新登录");
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new ApiError(401, "UNAUTHORIZED", "请先登录管理后台");
  return session;
}

export async function hasAdmin() {
  return Boolean(await one(sql("SELECT 1 FROM admins LIMIT 1")));
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.AIFAMILY_RUNTIME === "workers" || process.env.FORCE_SECURE_COOKIE === "1",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.AIFAMILY_RUNTIME === "workers" || process.env.FORCE_SECURE_COOKIE === "1",
    path: "/",
    maxAge: 0,
  });
}
