import { ok, handleRouteError } from "@/lib/api";
import { countPublicSites, getCategories } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    return ok(getCategories(), { total: countPublicSites() });
  } catch (error) {
    return handleRouteError(error);
  }
}
