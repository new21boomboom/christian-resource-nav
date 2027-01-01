import type { TranslatedLocale } from "@/lib/i18n/locales";

export const availabilityStatuses = [
  "DIRECT",
  "UNSTABLE",
  "PARTIAL",
  "BLOCKED",
  "UNTESTED",
] as const;

export type AvailabilityStatus = (typeof availabilityStatuses)[number];
export type SiteAvailabilityFilter = AvailabilityStatus | "OTHER";
export const mainlandAccessStatuses = ["ACCESSIBLE", "PARTIAL", "INACCESSIBLE", "UNTESTED"] as const;
export type MainlandAccessStatus = (typeof mainlandAccessStatuses)[number];
export interface MainlandTiming {
  averageMs: number | null;
  httpError: number | null;
}
export interface MainlandAccessEntry extends MainlandTiming {
  id: number;
  slug: string;
  name: string;
  url: string;
  status: MainlandAccessStatus;
  checkedAt: string | null;
  manual: number;
  autoStatus: MainlandAccessStatus | null;
  autoCheckedAt: string | null;
  probeSummary: string | null;
  probeCheckedAt: string | null;
  autoHealthStatus: HealthStatus;
  autoHealthCheckedAt: string | null;
  manualHealthStatus: "UP" | "DOWN" | null;
  manualHealthCheckedAt: string | null;
}
export interface FeaturedEntry {
  id: number;
  slug: string;
  name: string;
  url: string;
  featured: boolean;
}
export type MainlandAccessFilter = MainlandAccessStatus | "OTHER";
export type HealthStatus = "UNKNOWN" | "UP" | "DOWN";
export type CheckTrigger = "AUTO" | "MANUAL";
export type SelectionMode = "single" | "multiple";

export interface SiteSettings {
  siteName: string;
  subtitle: string;
  logoPath: string | null;
  heroText: string;
  primaryColor: string;
  aboutText: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  description: string;
  enabled: boolean;
  position: number;
  siteCount?: number;
  manualSiteOrder?: boolean;
}

export interface Tag {
  id: number;
  groupId: number;
  name: string;
  color: string;
  enabled: boolean;
  position: number;
}

export interface TagGroup {
  id: number;
  name: string;
  selectionMode: SelectionMode;
  enabled: boolean;
  position: number;
  tags: Tag[];
}

export interface SiteSummary {
  /** Only returned when a non-default language is explicitly requested. */
  displayName?: string;
  id: number;
  slug: string;
  nameZh: string;
  nameOriginal: string | null;
  url: string;
  shortDescription: string;
  logoPath: string | null;
  category: Category;
  categories: Category[];
  googlePlayUrl: string | null;
  appStoreUrl: string | null;
  tags: Tag[];
  healthStatus: HealthStatus;
  healthCheckedAt: string | null;
  healthLastSuccessAt: string | null;
  mainlandAccessStatus: MainlandAccessStatus;
  mainlandPending?: "RETRY" | "INCONCLUSIVE" | null;
  mainlandAccessCheckedAt: string | null;
  mainlandAccessNote: string;
  /** @deprecated Use mainlandAccessStatus. */
  availabilityStatus: AvailabilityStatus;
  availabilityCheckedAt: string | null;
  availabilityNote: string;
  featured: boolean;
  published: boolean;
  position: number;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SiteCardData = Partial<Pick<SiteSummary, "createdAt">> & Pick<SiteSummary,
  "id" | "slug" | "nameZh" | "nameOriginal" | "displayName" | "shortDescription" | "logoPath" | "featured" |
  "healthStatus" | "healthCheckedAt" | "healthLastSuccessAt" | "mainlandAccessStatus" | "mainlandPending"
> & {
  categories: Array<Pick<Category, "id" | "name" | "color">>;
  tags: Array<Pick<Tag, "id" | "name">>;
};

export interface SiteDetail extends SiteSummary {
  mainlandHistory?: {
    today: number;
    days: Record<number, "ACCESSIBLE" | "PARTIAL" | "INACCESSIBLE">;
    averageMs?: Record<number, number>;
  };
  description: string;
  imagePath: string | null;
  imagePaths: string[];
}

export interface AdminSite extends SiteDetail {
  imagePathsEn: string[];
  urlEn: string | null;
  healthConsecutiveFailures: number;
}

export type SiteCopy = { displayName: string; shortDescription: string; description: string };
export type SiteTranslations = Partial<Record<TranslatedLocale, SiteCopy>>;

export interface SiteInput {
  translations?: SiteTranslations;
  nameZh: string;
  nameOriginal?: string | null;
  slug?: string;
  url: string;
  shortDescription: string;
  description: string;
  logoPath?: string | null;
  imagePath?: string | null;
  imagePaths?: string[];
  imagePathsEn?: string[];
  urlEn?: string | null;
  categoryId: number;
  extraCategoryIds?: number[];
  googlePlayUrl?: string | null;
  appStoreUrl?: string | null;
  tagIds: number[];
  mainlandAccessStatus: MainlandAccessStatus;
  mainlandAccessNote?: string;
  featured?: boolean;
  published?: boolean;
}

export interface AvailabilityCheck {
  id: number;
  siteId: number;
  checkedAt: string;
  httpStatus: number | null;
  finalUrl: string | null;
  durationMs: number;
  errorMessage: string | null;
  success: boolean;
  trigger: CheckTrigger;
  healthStatus: HealthStatus;
  healthCheckedAt: string | null;
  healthLastSuccessAt: string | null;
  healthConsecutiveFailures: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
