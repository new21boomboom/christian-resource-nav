import { adminRoute } from "@/lib/admin-route";
import { fail, ok } from "@/lib/api";
import { readAdminPage } from "@/lib/repositories/admin-pagination";
import { listMainlandAccess } from "@/lib/repositories/mainland-access";

export async function GET(request: Request) {
  const response = await adminRoute(request, async () => {
    const params = new URL(request.url).searchParams;
    const query = (params.get("q") ?? "").trim().toLowerCase();
    const cursor = params.get("after") ?? "0";
    const after = Number(cursor);
    if (query.length > 120 || !/^\d{1,16}$/.test(cursor) || !Number.isSafeInteger(after)) {
      return fail(400, "VALIDATION_ERROR", "搜索词或分页参数无效");
    }
    return ok(await listMainlandAccess(query, after, readAdminPage(params)));
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
