import { connection } from "next/server";
import { handleRouteError, serializedOk } from "@/lib/api";
import { listSitesJson } from "@/lib/repositories/catalog";
import { parseSiteListParams } from "@/lib/site-list-params";

export async function GET(request: Request) {
  try {
    await connection();
    const params = new URL(request.url).searchParams;
    const options = parseSiteListParams(params);
    const { itemsJson, ...meta } = await listSitesJson(options, params.get("view") === "cards" ? "cards" : undefined);
    const response = serializedOk(itemsJson, meta);
    const { headers } = response;
    // Cache browsing requests while keeping free-text results and immediate probe refreshes live.
    if (!params.has("fresh") && !options.query?.trim() && options.sort !== "checked") {
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      headers.set("Cloudflare-CDN-Cache-Control", "public, max-age=45");
    } else {
      headers.set("Cache-Control", "private, no-store");
    }
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
