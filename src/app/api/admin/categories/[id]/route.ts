import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { deleteCategory, setCategorySiteOrder, updateCategory } from "@/lib/repositories/admin";
import { getCategorySiteOrder } from "@/lib/repositories/catalog";
import { categoryInputSchema, categoryOrderSchema } from "@/lib/validation";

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

function orderId(id: string) {
  return id === "home" ? id : Number(id);
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => ok(await getCategorySiteOrder(orderId((await context.params).id))));
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const id = orderId((await context.params).id);
    const { siteIds } = categoryOrderSchema.parse(await parseJson(request));
    await setCategorySiteOrder(id, siteIds);
    return ok(await getCategorySiteOrder(id));
  }, { mutate: true });
}
