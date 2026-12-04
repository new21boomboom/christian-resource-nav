import { publicCachedOk, handleRouteError } from "@/lib/api";
import { getTagGroups } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    return publicCachedOk(await getTagGroups(), 120);
  } catch (error) {
    return handleRouteError(error);
  }
}
