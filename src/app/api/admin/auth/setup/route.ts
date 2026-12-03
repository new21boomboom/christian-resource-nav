import { assertSameOrigin, created, handleRouteError, parseJson, ApiError } from "@/lib/api";
import { createSession, hashPassword, hasAdmin, setSessionCookie } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { setupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (hasAdmin()) throw new ApiError(409, "ALREADY_INITIALIZED", "管理员已经创建");
    const input = setupSchema.parse(await parseJson(request));
    const result = getDb().prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(input.username, hashPassword(input.password));
    await setSessionCookie(createSession({ adminId: Number(result.lastInsertRowid), username: input.username }));
    return created({ username: input.username });
  } catch (error) {
    return handleRouteError(error);
  }
}
