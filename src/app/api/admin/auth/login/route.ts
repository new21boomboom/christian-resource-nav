import { usesRequestBindings } from "@/lib/runtime-mode";
import { assertSameOrigin, handleRouteError, readSmallJson, ApiError, ok } from "@/lib/api";
import { createSession, setSessionCookie, signCommentValue, verifyAdminPassword } from "@/lib/auth";
import { batch, sql } from "@/lib/data";
import { isAdminPassword } from "@/lib/auth-validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readSmallJson(request, 2048) as { username?: unknown; password?: unknown } | null;
    const username = typeof input?.username === "string" ? input.username.trim() : "";
    const password = input?.password;
    if (!username || username.length > 40 || !isAdminPassword(password, 1)) {
      throw new ApiError(400, "VALIDATION_ERROR", "请填写有效的用户名和密码");
    }
    const ip = request.headers.get("x-aifamily-visitor-ip");
    if (!ip && usesRequestBindings()) {
      throw new ApiError(503, "VISITOR_UNAVAILABLE", "暂时无法验证访客，请稍后再试");
    }
    const key = signCommentValue("login", ip ?? "local");
    const now = Date.now();
    const [, allowed, found] = await batch([
      sql("DELETE FROM admin_login_attempts WHERE expires_at <= ?", now),
      sql(`INSERT INTO admin_login_attempts (ip_digest, attempt_count, expires_at) VALUES (?, 1, ?)
        ON CONFLICT(ip_digest) DO UPDATE SET attempt_count = attempt_count + 1, expires_at = excluded.expires_at
        WHERE attempt_count < 5`, key, now + 15 * 60 * 1000),
      sql("SELECT id, username, password_hash FROM admins WHERE username = ?", username),
    ]);
    if (!allowed.meta.changes) throw new ApiError(429, "TOO_MANY_ATTEMPTS", "登录尝试过多，请稍后再试");
    const admin = found.results[0] as { id: number; username: string; password_hash: string } | undefined;
    if (!admin || !(await verifyAdminPassword(password, admin.password_hash))) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "用户名或密码不正确");
    }
    await batch([sql("DELETE FROM admin_login_attempts WHERE ip_digest = ?", key)]);
    await setSessionCookie(createSession({ adminId: Number(admin.id), username: admin.username }, admin.password_hash));
    return ok({ username: admin.username });
  } catch (error) {
    return handleRouteError(error);
  }
}
