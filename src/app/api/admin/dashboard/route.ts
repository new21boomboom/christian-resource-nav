import { ok } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";
import { getDashboard } from "@/lib/repositories/admin";

export async function GET(request: Request) {
  return adminRoute(request, async () => ok(await getDashboard()));
}
