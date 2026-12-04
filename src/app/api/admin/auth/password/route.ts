import { z } from "zod";
import { ApiError, assertSameOrigin, handleRouteError, ok, parseJson } from "@/lib/api";
import { changeAdminPassword, clearSessionCookie } from "@/lib/auth";
import { loginSchema, setupSchema } from "@/lib/auth-validation";

const passwordChangeSchema = z.object({
  currentPassword: loginSchema.shape.password,
  newPassword: setupSchema.shape.password,
  confirmPassword: setupSchema.shape.password,
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = passwordChangeSchema.safeParse(await parseJson(request));
    if (!input.success) throw new ApiError(400, "INVALID_PASSWORD_INPUT", "请填写当前密码，新密码须为 10 到 200 个字符");
    const { currentPassword, newPassword, confirmPassword } = input.data;
    if (newPassword !== confirmPassword) throw new ApiError(400, "PASSWORD_MISMATCH", "两次输入的新密码不一致");
    if (newPassword === currentPassword) throw new ApiError(400, "PASSWORD_UNCHANGED", "新密码不能与当前密码相同");

    await changeAdminPassword(currentPassword, newPassword);
    await clearSessionCookie();
    return ok({ passwordChanged: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
