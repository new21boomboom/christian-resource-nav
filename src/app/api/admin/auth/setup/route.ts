import { usesRequestBindings } from "@/lib/runtime-mode";
import { assertSameOrigin, created, handleRouteError, parseJson, ApiError } from "@/lib/api";
import { createSession, hashAdminPassword, hasAdmin, setSessionCookie } from "@/lib/auth";
import { batch, sql } from "@/lib/data";
import { setupSchema } from "@/lib/auth-validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (usesRequestBindings()) {
      throw new ApiError(403, "SETUP_DISABLED", "请通过迁移导入管理员账号");
    }
    if (await hasAdmin()) throw new ApiError(409, "ALREADY_INITIALIZED", "管理员已经创建");
    const input = setupSchema.parse(await parseJson(request));
    const passwordHash = await hashAdminPassword(input.password);
    const [result] = await batch([sql(`
      INSERT INTO admins (username, password_hash)
      SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM admins)
    `, input.username, passwordHash)]);
    if (!result.meta.changes) throw new ApiError(409, "ALREADY_INITIALIZED", "管理员已经创建");
    await setSessionCookie(createSession({ adminId: Number(result.meta.last_row_id), username: input.username }, passwordHash));
    return created({ username: input.username });
  } catch (error) {
    return handleRouteError(error);
  }
}
