import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { reorderRows } from "@/lib/repositories/admin";
import { reorderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  return adminRoute(request, async () => {
    await reorderRows("tag_groups", reorderSchema.parse(await parseJson(request)).ids);
    return ok({ reordered: true });
  }, { mutate: true });
}
