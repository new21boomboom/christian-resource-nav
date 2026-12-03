import { connection } from "next/server";
import { handleRouteError, ok } from "@/lib/api";
import { listSites } from "@/lib/repositories/catalog";
import { parseSiteListParams } from "@/lib/site-list-params";

export async function GET(request: Request) {
  try {
    await connection();
    const result = listSites(parseSiteListParams(new URL(request.url).searchParams));
    return ok(result.items, {
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
