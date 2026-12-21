import { created, ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { createTagGroup } from "@/lib/repositories/admin";
import { getTagGroups } from "@/lib/repositories/catalog";
import { tagGroupInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok(await getTagGroups({ includeDisabled: true })));
}

export async function POST(request: Request) {
  return adminRoute(request, async () => created(await createTagGroup(tagGroupInputSchema.parse(await parseJson(request)))), { mutate: true });
}
