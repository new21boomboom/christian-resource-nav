import { fail, handleRouteError, serializedOk } from "@/lib/api";
import { getPublicSiteJson } from "@/lib/repositories/catalog";
import { apiLocale } from "@/lib/i18n/locales";
import { connection } from "next/server";

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    await connection();
    const { slug } = await context.params;
    const site = await getPublicSiteJson(slug, apiLocale(new URL(request.url).searchParams.get("lang")));
    return site ? serializedOk(site) : fail(404, "SITE_NOT_FOUND", "没有找到这个网站");
  } catch (error) {
    return handleRouteError(error);
  }
}
