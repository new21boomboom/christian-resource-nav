import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { deleteTag, updateTag } from "@/lib/repositories/admin";
import { tagInputSchema } from "@/lib/validation";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    return ok(await updateTag(Number(id), tagInputSchema.parse(await parseJson(request))));
  }, { mutate: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const replacement = Number(new URL(request.url).searchParams.get("replacement"));
    await deleteTag(Number(id), Number.isInteger(replacement) && replacement > 0 ? replacement : undefined);
    return ok({ deleted: true });
  }, { mutate: true });
}
