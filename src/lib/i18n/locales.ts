export const locales = ["zh-Hans", "zh-Hant", "en"] as const;
export type Locale = (typeof locales)[number];
export type TranslatedLocale = Exclude<Locale, "zh-Hans">;
export const defaultLocale = "zh-Hans";
export const languageNames: Record<Locale, string> = { "zh-Hans": "简体中文", "zh-Hant": "繁體中文", en: "English" };

export function localeFromSegment(segment?: string): TranslatedLocale | undefined {
  return segment === "en" ? "en" : segment === "zh-hant" ? "zh-Hant" : undefined;
}

export function apiLocale(value: string | null): TranslatedLocale | undefined {
  return value === "en" ? "en" : value === "zh-Hant" ? "zh-Hant" : undefined;
}

export function splitLocalePath(path: string): { locale: Locale; path: string } {
  const match = /^\/(en|zh-hant)(?=\/|\?|#|$)/.exec(path);
  if (!match) return { locale: defaultLocale, path };
  const rest = path.slice(match[0].length);
  return { locale: localeFromSegment(match[1])!, path: rest.startsWith("/") ? rest : `/${rest}` };
}

export function localePath(path: string, locale: Locale) {
  const { path: unprefixed } = splitLocalePath(path);
  if (locale === defaultLocale) return unprefixed;
  return `/${locale.toLowerCase()}${/^\/(?:[?#]|$)/.test(unprefixed) ? unprefixed.slice(1) : unprefixed}`;
}

/** Return links can only point to one of our three homepages. Keep their filter parameters. */
export function catalogReturn(path: string | null | undefined, locale: Locale) {
  if (path && /^\/(?:en\/?|zh-hant\/?)?(?:\?[^#]*)?$/.test(path)) return localePath(path, locale);
  return localePath("/", locale);
}

export function switchLanguageHref(current: URL, locale: Locale) {
  const path = splitLocalePath(current.pathname).path;
  const params = new URLSearchParams(current.search);
  if (path.startsWith("/sites/") && params.has("from")) {
    params.set("from", catalogReturn(params.get("from"), locale));
  }
  const search = params.toString();
  return `${localePath(path, locale)}${search ? `?${search}` : ""}${current.hash}`;
}
