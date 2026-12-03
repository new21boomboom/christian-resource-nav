import { assertSameOrigin, handleRouteError, parseJson, ApiError, ok } from "@/lib/api";
import { createSession, setSessionCookie, verifyPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { loginSchema } from "@/lib/validation";

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const current = attempts.get(key);
    if (current && current.resetAt > now && current.count >= 5) {
      throw new ApiError(429, "TOO_MANY_ATTEMPTS", "登录尝试过多，请稍后再试");
    }
    const input = loginSchema.parse(await parseJson(request));
    const admin = getDb().prepare("SELECT id, username, password_hash FROM admins WHERE username = ?").get(input.username) as
      | { id: number; username: string; password_hash: string }
      | undefined;
    if (!admin || !verifyPassword(input.password, admin.password_hash)) {
      attempts.set(key, {
        count: current && current.resetAt > now ? current.count + 1 : 1,
        resetAt: now + 15 * 60 * 1000,
      });
      throw new ApiError(401, "INVALID_CREDENTIALS", "用户名或密码不正确");
    }
    attempts.delete(key);
    await setSessionCookie(createSession({ adminId: Number(admin.id), username: admin.username }));
    return ok({ username: admin.username });
  } catch (error) {
    return handleRouteError(error);
  }
}
