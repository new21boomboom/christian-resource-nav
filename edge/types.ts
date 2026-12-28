import type { Guide, Discovery, GuideLink } from "@/components/discovery";
import type { Locale } from "@/lib/i18n/locales";
import type { Category, SiteCardData, SiteDetail, SiteSettings, TagGroup } from "@/lib/types";
import type { CatalogResults } from "@/lib/catalog-history";

export interface Snapshot {
  settings: SiteSettings;
  categories: Category[];
  tagGroups: TagGroup[];
  results: CatalogResults;
}

export type Page = { kind: "home" | "about" | "faith-statement" | "submit" | "login" | "detail-fallback" | "admin" } | { kind: "detail"; site: SiteDetail; live?: boolean; related?: Discovery }
  | { kind: "topic"; guide: Guide }
  | { kind: "category"; category: Category; guides?: GuideLink[]; sites: SiteCardData[] };

export type InitialPage = { snapshot: Snapshot; page: Page; locale: Locale; analytics?: boolean };
