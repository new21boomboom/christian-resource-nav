import { adminRoute } from "@/lib/admin-route";
import { fail, ok, readSmallJson } from "@/lib/api";
import { updateMainlandAccess, updateManualHealth } from "@/lib/repositories/mainland-access";
import { mainlandAccessStatuses } from "@/lib/types";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const response = await adminRoute(request, async () => {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!/^[1-9]\d{0,15}$/.test(rawId) || !Number.isSafeInteger(id)) {
      return fail(400, "VALIDATION_ERROR", "资源编号无效");
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return fail(415, "JSON_REQUIRED", "请使用 JSON 提交直连状态");
    }
    const body = await readSmallJson(request, 256) as { status?: unknown; healthStatus?: unknown } | null;
    if (body?.healthStatus !== undefined) {
      const health = body.healthStatus;
      if (body.status !== undefined || (health !== "UP" && health !== "DOWN" && health !== "AUTO")) {
        return fail(400, "VALIDATION_ERROR", "请选择有效的网站在线状态");
      }
      return ok(await updateManualHealth(id, health));
    }
    const status = body?.status === "AUTO" ? "AUTO" : mainlandAccessStatuses.find((value) => value === body?.status);
    if (!status) return fail(400, "VALIDATION_ERROR", "请选择有效的大陆直连状态");
    return ok(await updateMainlandAccess(id, status));
  }, { mutate: true });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
