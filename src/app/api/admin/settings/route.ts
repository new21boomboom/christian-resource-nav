import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { updateSettings } from "@/lib/repositories/admin";
import { getSettings } from "@/lib/repositories/catalog";
import { settingsInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok(await getSettings()));
}

export async function PUT(request: Request) {
  return adminRoute(request, async () => {
    const input = settingsInputSchema.parse(await parseJson(request));
    return ok(await updateSettings({ ...input, logoPath: input.logoPath ?? null }));
  }, { mutate: true });
}
