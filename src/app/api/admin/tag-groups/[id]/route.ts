import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { deleteTagGroup, updateTagGroup } from "@/lib/repositories/admin";
import { tagGroupInputSchema } from "@/lib/validation";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    return ok(await updateTagGroup(Number(id), tagGroupInputSchema.parse(await parseJson(request))));
  }, { mutate: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    await deleteTagGroup(Number(id));
    return ok({ deleted: true });
  }, { mutate: true });
}
