import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { reorderSites } from "@/lib/repositories/admin";
import { siteReorderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  return adminRoute(request, async () => {
    const input = siteReorderSchema.parse(await parseJson(request));
    await reorderSites(input.groups);
    return ok({ reordered: true });
  }, { mutate: true });
}
