import { ok, parseJson } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { importData } from "@/lib/backup";

export async function POST(request: Request) {
  return adminRoute(request, async () => ok(await importData(await parseJson(request))), { mutate: true });
}
