import { resourceName } from "@/lib/i18n/resource-name";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { publicOrigin } from "@/lib/public-origin";
import type { InitialPage } from "./types";
import type { SiteCardData } from "@/lib/types";

export function categoryItems(sites: SiteCardData[], locale: Locale) {
  return sites.map((site, index) => ({
    "@type": "ListItem", position: index + 1, name: resourceName(site), url: publicOrigin + localePath("/sites/" + site.slug, locale),
  }));
}

export interface CatalogTemplate {
  initial: InitialPage;
  before: string;
  after: string;
  tail: string;
  count: number;
  cards: Record<string, string>;
  ribbon: string;
  footers: Record<string, string>;
}

// Store only permutations of the curated grid, not a second copy of the catalog.
export function categoryOrders(sites: SiteCardData[]) {
  const rows = sites.map((site, index) => ({
    index, id: site.id, created: site.createdAt ?? "", checked: site.healthCheckedAt ?? "",
    // SQLite NOCASE folds ASCII only.
    name: (site.displayName ?? site.nameZh).replace(/[A-Z]/g, c => c.toLowerCase()),
  }));
  const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
  const order = (by: (a: typeof rows[number], b: typeof rows[number]) => number) =>
    [...rows].sort(by).map(row => row.index).join(",");
  return [
    order((a,b) => compare(b.created, a.created) || b.id - a.id),
    order((a,b) => compare(b.checked, a.checked) || a.id - b.id),
    order((a,b) => compare(a.name, b.name) || a.id - b.id),
  ].join(";");
}

export function snapshotHtml(template: CatalogTemplate, sites: SiteCardData[]) {
  const { initial, cards, footers, ribbon, count } = template;
  if (sites.length !== count || new Set(sites.map(site => site.slug)).size !== count) throw new Error("Incomplete snapshot");
  if (initial.page.kind === "home") initial.snapshot.results.sites = sites;
  else if (initial.page.kind !== "category") throw new Error("Invalid snapshot page");
  const preloads = new Set<string>();
  const grid = sites.map((site, index) => {
    let card = cards[site.slug];
    const health = site.healthStatus === "UNKNOWN" && site.healthCheckedAt ? "RETRY" : site.healthStatus;
    const footer = footers[health + (site.mainlandPending ?? site.mainlandAccessStatus)];
    if (!card || !footer) throw new Error("Missing card template");
    if (index < 4) {
      card = card.replace('loading="lazy"', 'loading="eager"');
      const logo = card.match(/<img src="([^"]+)"/)?.[1];
      const sources = card.match(/<img [^>]*srcSet="([^"]+)"/)?.[1];
      if (sources) preloads.add('<link rel="preload" as="image" imageSrcSet="' + sources + '"/>');
      else if (logo) preloads.add(`<link rel="preload" as="image" href="${logo}"/>`);
    }
    if (site.featured) {
      const opening = card.match(/^<a [^>]*>/)?.[0];
      if (!opening) throw new Error("Missing featured card opening tag");
      card = opening + ribbon + card.slice(opening.length);
    }
    return card + footer;
  }).join("");
  const before = template.before.replace(/<link rel="preload" as="image" (?:href|imageSrcSet)="[^"]+"\/>/g, "")
    .replace('<div class="public-page"', () => [...preloads].join("") + '<div class="public-page"');
  if (initial.page.kind === "category") {
    // Keep the search engines' list in sync with the visible card order.
    const updated = before.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/g, (tag, json) => {
      const data = JSON.parse(json);
      if (data.mainEntity?.["@type"] !== "ItemList") return tag;
      data.mainEntity.itemListElement = categoryItems(sites, initial.locale);
      return '<script type="application/ld+json">' + JSON.stringify(data).replaceAll("<", "\\u003c") + "</script>";
    });
    return updated.replace(/data-orders="[0-9,;]*"/, 'data-orders="' + categoryOrders(sites) + '"') + grid + template.after;
  }
  return before + grid + template.after + JSON.stringify(initial).replaceAll("<", "\\u003c") + template.tail;
}
