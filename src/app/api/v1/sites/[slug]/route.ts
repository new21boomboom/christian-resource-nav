import { fail, handleRouteError, ok } from "@/lib/api";
import { getSiteBySlug } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    await connection();
    const { slug } = await context.params;
    const site = getSiteBySlug(slug);
    return site ? ok(site) : fail(404, "SITE_NOT_FOUND", "没有找到这个网站");
  } catch (error) {
    return handleRouteError(error);
  }
}
