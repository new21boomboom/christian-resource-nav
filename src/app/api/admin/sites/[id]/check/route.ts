import { ok } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { publicHostname } from "@/lib/public-origin";
import { workerEnv } from "@/lib/data";
import { checkFromCloudflare } from "@/lib/cloudflare-probe";
import { checkSiteAvailability } from "@/lib/availability";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async () => {
    const { id } = await context.params;
    const env = workerEnv();
    return ok(env
      ? await checkFromCloudflare(env.DB, Number(id), ["aifamily.sbs", publicHostname, new URL(request.url).hostname])
      : await checkSiteAvailability(Number(id)));
  }, { mutate: true });
}
