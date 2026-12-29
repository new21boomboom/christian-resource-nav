import { ApiError, ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { getSiteTranslations, permanentlyDeleteSite, restoreSite, trashSite, updateSite } from "@/lib/repositories/admin";
import { siteInputSchema } from "@/lib/validation";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const response = ok(await getSiteTranslations(Number(id)));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const input = siteInputSchema.parse(await parseJson(request));
    return ok(await updateSite(Number(id), input));
  }, { mutate: true });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const body = (await parseJson(request)) as { action?: string };
    if (body.action !== "restore") throw new ApiError(400, "INVALID_ACTION", "不支持的操作");
    await restoreSite(Number(id));
    return ok({ restored: true });
  }, { mutate: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const permanent = new URL(request.url).searchParams.get("permanent") === "1";
    if (permanent) await permanentlyDeleteSite(Number(id));
    else await trashSite(Number(id));
    return ok({ deleted: true, permanent });
  }, { mutate: true });
}
