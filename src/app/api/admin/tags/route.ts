import { created, ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { createTag } from "@/lib/repositories/admin";
import { getTagGroups } from "@/lib/repositories/catalog";
import { tagInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok((await getTagGroups({ includeDisabled: true })).flatMap((group) => group.tags)));
}

export async function POST(request: Request) {
  return adminRoute(request, async () => created(await createTag(tagInputSchema.parse(await parseJson(request)))), { mutate: true });
}
