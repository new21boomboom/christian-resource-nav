import { ok, handleRouteError } from "@/lib/api";
import { getTagGroups } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    return ok(getTagGroups());
  } catch (error) {
    return handleRouteError(error);
  }
}
