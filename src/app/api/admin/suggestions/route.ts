import { z } from "zod";
import { adminRoute } from "@/lib/admin-route";
import { ok } from "@/lib/api";
import { commentResponse } from "@/lib/comment-http";
import { commentStatuses } from "@/lib/comment-types";
import { readAdminPage } from "@/lib/repositories/admin-pagination";
import { listSuggestions } from "@/lib/repositories/suggestions";


export async function GET(request: Request) {
  return commentResponse(() => adminRoute(request, async () => {
    const params = new URL(request.url).searchParams;
    const status = z.enum(commentStatuses).parse(params.get("status") ?? "PENDING");
    return ok(await listSuggestions(status, readAdminPage(params)));
  }));
}
