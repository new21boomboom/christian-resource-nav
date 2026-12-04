import { adminRoute } from "@/lib/admin-route";
import { exportData } from "@/lib/backup";

export async function GET(request: Request) {
  return adminRoute(request, async () => new Response(JSON.stringify(await exportData(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="christian-nav-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  }));
}
