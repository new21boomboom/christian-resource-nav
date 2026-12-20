import type { InitialPage } from "./types";
import type { SiteCardData } from "@/lib/types";
import { healthDisplayTime } from "@/lib/site-status";
import { publicText } from "@/lib/i18n/messages";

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
  const english = initial.locale === "en";
  const checked = publicText(initial.locale)("探测时间");
  const preloads = new Set<string>();
  const grid = sites.map((site, index) => {
    let card = cards[site.slug];
    let footer = footers[site.healthStatus + site.mainlandAccessStatus];
    if (!card || !footer) throw new Error("Missing card template");
    if (index < 4) {
      card = card.replace('loading="lazy"', 'loading="eager"');
      const logo = card.match(/<img src="([^"]+)"/)?.[1];
      if (logo) preloads.add(`<link rel="preload" as="image" href="${logo}"/>`);
    }
    if (site.featured) card = card.replace('class="site-card">', () => 'class="site-card">' + ribbon);
    const value = healthDisplayTime(site);
    if (value) {
      // The server HTML uses Asia/Shanghai; avoid constructing Intl formatters on each cron run.
      if (!/^[0-9T:Z. +\-]+$/.test(value)) throw new Error("Invalid check time");
      const iso = new Date(Date.parse(value.includes("T") ? value : value.replace(" ", "T") + "Z") + 8 * 3600000).toISOString();
      const year = iso.slice(0, 4);
      const day = iso.slice(5, 10).replace("-", "/");
      const time = iso.slice(11, 16);
      const full = english ? day + "/" + year + "," : year + "/" + day;
      const stamp = `<time dateTime="${value}" title="${checked} ${full} ${time}">${day}${english ? "," : ""} ${time}</time>`;
      footer = footer.replace("</span></span>", () => "</span>" + stamp + "</span>");
    }
    return card + footer;
  }).join("");
  const before = template.before.replace(/<link rel="preload" as="image" href="[^"]+"\/>/g, "")
    .replace('<div class="public-page"', () => [...preloads].join("") + '<div class="public-page"');
  if (initial.page.kind === "category") {
    return before.replace(/data-orders="[0-9,;]*"/, 'data-orders="' + categoryOrders(sites) + '"') + grid + template.after;
  }
  return before + grid + template.after + JSON.stringify(initial).replaceAll("<", "\\u003c") + template.tail;
}
