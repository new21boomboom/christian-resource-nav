import { created, ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { createSite } from "@/lib/repositories/admin";
import { listSites } from "@/lib/repositories/catalog";
import { siteInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok((await listSites({ publicOnly: false, includeDeleted: true, pageSize: 100 })).items));
}

export async function POST(request: Request) {
  return adminRoute(request, async () => {
    const input = siteInputSchema.parse(await parseJson(request));
    return created(await createSite(input));
  }, { mutate: true });
}
