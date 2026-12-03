export interface ReorderSite {
  id: number;
  categoryId: number;
  position: number;
}

export function moveSite(
  sites: ReorderSite[],
  siteId: number,
  destinationCategoryId: number,
  destinationIndex: number,
) {
  const moving = sites.find((site) => site.id === siteId);
  if (!moving) return sites;
  const categoryIds = [...new Set(sites.map((site) => site.categoryId))];
  const groups = new Map(
    categoryIds.map((categoryId) => [
      categoryId,
      sites
        .filter((site) => site.categoryId === categoryId && site.id !== siteId)
        .sort((a, b) => a.position - b.position),
    ]),
  );
  const destination = groups.get(destinationCategoryId) ?? [];
  destination.splice(
    Math.min(Math.max(destinationIndex, 0), destination.length),
    0,
    { ...moving, categoryId: destinationCategoryId },
  );
  groups.set(destinationCategoryId, destination);
  return categoryIds.flatMap((categoryId) =>
    (groups.get(categoryId) ?? []).map((site, position) => ({ ...site, position })),
  );
}
