import { publicCachedOk, handleRouteError } from "@/lib/api";
import { countPublicSites, getCategories } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    return publicCachedOk(await getCategories(), 120, { total: await countPublicSites() });
  } catch (error) {
    return handleRouteError(error);
  }
}
