import { fail, handleRouteError, serializedOk } from "@/lib/api";
import { getPublicSiteJson } from "@/lib/repositories/catalog";
import { connection } from "next/server";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    await connection();
    const { slug } = await context.params;
    const site = await getPublicSiteJson(slug);
    return site ? serializedOk(site) : fail(404, "SITE_NOT_FOUND", "没有找到这个网站");
  } catch (error) {
    return handleRouteError(error);
  }
}
