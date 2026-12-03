import { HomeClient } from "@/components/home-client";
import { generatePublicMetadata, getPublicSettings } from "@/lib/public-settings";
import { getCategories, getTagGroups, listSites } from "@/lib/repositories/catalog";
import { homeSiteListParams, parseSiteListParams } from "@/lib/site-list-params";

export const instant = false;
export const generateMetadata = generatePublicMetadata;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [settings, search] = await Promise.all([getPublicSettings(), searchParams]);
  const params = homeSiteListParams({ get(name) {
    const value = search[name];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  } });
  const { items, total } = listSites(parseSiteListParams(params));
  const requestKey = params.toString();
  return (
    <HomeClient
      key={requestKey}
      settings={settings}
      categories={getCategories()}
      tagGroups={getTagGroups()}
      initialResults={{ requestKey, sites: items, total, error: "" }}
    />
  );
}
