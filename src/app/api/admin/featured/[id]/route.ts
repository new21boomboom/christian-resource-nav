import { adminRoute } from "@/lib/admin-route";
import { fail, ok, readSmallJson } from "@/lib/api";
import { updateSiteFeatured } from "@/lib/repositories/featured";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const response = await adminRoute(request, async () => {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!/^[1-9]\d{0,15}$/.test(rawId) || !Number.isSafeInteger(id)) {
      return fail(400, "VALIDATION_ERROR", "资源编号无效");
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return fail(415, "JSON_REQUIRED", "请使用 JSON 提交推荐状态");
    }
    const body = await readSmallJson(request, 256) as { featured?: unknown } | null;
    if (typeof body?.featured !== "boolean") return fail(400, "VALIDATION_ERROR", "请选择有效的推荐状态");
    return ok(await updateSiteFeatured(id, body.featured));
  }, { mutate: true });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
