import { ok, handleRouteError } from "@/lib/api";
import { getSettings } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    return ok(getSettings());
  } catch (error) {
    return handleRouteError(error);
  }
}
