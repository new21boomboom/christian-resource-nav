import { ApiError, assertSameOrigin, handleRouteError, ok, readSmallJson } from "@/lib/api";
import { changeAdminPassword, clearSessionCookie } from "@/lib/auth";
import { isAdminPassword } from "@/lib/auth-validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readSmallJson(request, 4096) as { currentPassword?: unknown; newPassword?: unknown; confirmPassword?: unknown } | null;
    const { currentPassword, newPassword, confirmPassword } = input ?? {};
    if (!isAdminPassword(currentPassword, 1) || !isAdminPassword(newPassword, 10) ||
        !isAdminPassword(confirmPassword, 10)) {
      throw new ApiError(400, "INVALID_PASSWORD_INPUT", "请填写当前密码，新密码须为 10 到 200 个字符");
    }
    if (newPassword !== confirmPassword) throw new ApiError(400, "PASSWORD_MISMATCH", "两次输入的新密码不一致");
    if (newPassword === currentPassword) throw new ApiError(400, "PASSWORD_UNCHANGED", "新密码不能与当前密码相同");

    await changeAdminPassword(currentPassword, newPassword);
    await clearSessionCookie();
    return ok({ passwordChanged: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
