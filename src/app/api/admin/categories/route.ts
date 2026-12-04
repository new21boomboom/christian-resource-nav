import { created, ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { createCategory } from "@/lib/repositories/admin";
import { getCategories } from "@/lib/repositories/catalog";
import { categoryInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok(await getCategories({ includeDisabled: true })));
}

export async function POST(request: Request) {
  return adminRoute(request, async () => created(await createCategory(categoryInputSchema.parse(await parseJson(request)))) , { mutate: true });
}
