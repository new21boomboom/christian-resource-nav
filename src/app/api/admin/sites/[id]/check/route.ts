import { ok } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { checkSiteAvailability } from "@/lib/availability";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    return ok(await checkSiteAvailability(Number(id)));
  }, { mutate: true });
}
