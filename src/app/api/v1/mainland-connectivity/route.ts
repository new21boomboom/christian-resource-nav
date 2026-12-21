import { connection } from "next/server";
import { handleRouteError, ok, publicCachedOk } from "@/lib/api";
import { one, sql } from "@/lib/data";

export async function GET() {
  try {
    await connection();
    const result = await one<{ checkedAt: string | null }>(sql(
      "SELECT self_mainland_checked_at AS checkedAt FROM probe_dispatch_slot WHERE id = 1",
    ));
    const checkedAt = result?.checkedAt ?? null;
    return checkedAt ? publicCachedOk({ checkedAt }, 300) : ok({ checkedAt });
  } catch (error) {
    return handleRouteError(error);
  }
}
