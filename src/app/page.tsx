import { HomeClient } from "@/components/home-client";
import { generatePublicMetadata, getPublicSettings } from "@/lib/public-settings";
import { getCategories, getTagGroups, listSiteCards } from "@/lib/repositories/catalog";
import { homeSiteListParams, parseSiteListParams } from "@/lib/site-list-params";

// The SQLite-backed route reads the current catalog on navigation.
export const instant = false;
export const generateMetadata = generatePublicMetadata;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [settings, search] = await Promise.all([getPublicSettings(), searchParams]);
  const params = homeSiteListParams({ get(name) {
    const value = search[name];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  } });
  const [{ items, total }, categories, tagGroups] = await Promise.all([
    listSiteCards(parseSiteListParams(params)), getCategories(), getTagGroups(),
  ]);
  const requestKey = params.toString();
  return (
    <HomeClient
      key={requestKey}
      settings={settings}
      categories={categories}
      tagGroups={tagGroups}
      initialResults={{ requestKey, sites: items, total, error: "" }}
    />
  );
}
