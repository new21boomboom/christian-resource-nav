import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { deleteCategory, updateCategory } from "@/lib/repositories/admin";
import { categoryInputSchema } from "@/lib/validation";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    return ok(await updateCategory(Number(id), categoryInputSchema.parse(await parseJson(request))));
  }, { mutate: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const replacement = Number(new URL(request.url).searchParams.get("replacement"));
    await deleteCategory(Number(id), Number.isInteger(replacement) && replacement > 0 ? replacement : undefined);
    return ok({ deleted: true });
  }, { mutate: true });
}
