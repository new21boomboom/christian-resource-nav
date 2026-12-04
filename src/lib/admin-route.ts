import { assertSameOrigin, handleRouteError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

export async function adminRoute(
  request: Request,
  action: () => Promise<Response> | Response,
  options?: { mutate?: boolean },
) {
  try {
    if (options?.mutate) assertSameOrigin(request);
    await requireAdmin();
    return await action();
  } catch (error) {
    return handleRouteError(error);
  }
}
