import { apiLocale, defaultLocale, type Locale } from "@/lib/i18n/locales";
import { isMainlandFilter } from "@/lib/site-status";
import { availabilityStatuses, type SiteAvailabilityFilter } from "@/lib/types";
import type { SiteListOptions } from "@/lib/repositories/catalog";

export function parseSiteListParams(params: URLSearchParams): SiteListOptions {
  const category = Number(params.get("category"));
  const page = Number(params.get("page"));
  const pageSize = Number(params.get("pageSize"));
  const availability = params.get("availability") as SiteAvailabilityFilter | null;
  const mainlandAccess = params.get("mainlandAccess");
  const sort = params.get("sort");

  return {
    mainlandAccess: isMainlandFilter(mainlandAccess) ? mainlandAccess : undefined,
    query: params.get("q") || undefined,
    locale: apiLocale(params.get("lang")),
    categoryId: Number.isInteger(category) && category > 0 ? category : undefined,
    tagIds: params.getAll("tag").flatMap((value) => value.split(","))
      .map(Number).filter((value) => Number.isInteger(value) && value > 0),
    availability: availability === "OTHER" || (availability && availabilityStatuses.includes(availability))
      ? availability
      : undefined,
    sort: sort === "newest" || sort === "checked" || sort === "name" ? sort : "curated",
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: Number.isInteger(pageSize) && pageSize > 0 ? pageSize : undefined,
    publicOnly: true,
  };
}

export const catalogPageSize = 24;

export function homeSiteListParams(params: Pick<URLSearchParams, "get">, locale: Locale = defaultLocale) {
  const query = new URLSearchParams();
  for (const key of ["q", "category", "mainlandAccess", "availability", "sort"]) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  const tags = params.get("tags");
  if (tags) query.set("tag", tags);
  if (isMainlandFilter(query.get("mainlandAccess"))) query.delete("availability");
  if (!query.has("sort")) query.set("sort", "curated");
  query.set("pageSize", String(catalogPageSize));
  if (locale !== defaultLocale) query.set("lang", locale);
  return query;
}
