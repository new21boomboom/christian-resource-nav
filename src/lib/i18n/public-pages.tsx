import { SuggestPage } from "@/components/suggest-page";
import "server-only";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home-client";
import { AboutContent } from "@/components/about-client";
import { FaithStatementContent } from "@/components/faith-statement-content";
import { faithStatements } from "./faith-statement";
import { SiteDetailClient } from "@/components/site-detail-client";
import { publicOrigin } from "@/lib/public-origin";
import { getPublicSettings } from "@/lib/public-settings";
import { getCategories, getPublicSiteJson, getTagGroups, listSiteCards } from "@/lib/repositories/catalog";
import { homeSiteListParams, parseSiteListParams } from "@/lib/site-list-params";
import { catalogReturn, defaultLocale, localeFromSegment, localePath, locales, type Locale } from "./locales";
import { brandName, catalogDescription, catalogTitle, publicText } from "./messages";
import { resourceName } from "./resource-name";
import type { SiteDetail } from "@/lib/types";

type Search = Record<string, string | string[] | undefined>;
export function requiredLocale(lang: string) { return localeFromSegment(lang) ?? notFound(); }

export async function publicPageMetadata(locale: Locale, path: string, slug?: string): Promise<Metadata> {
  const settings = await getPublicSettings();
  const t = publicText(locale);
  const name = brandName(settings.siteName, locale);
  const site = slug ? await detail(slug, locale) : null;
  return {
    title: site ? `${resourceName(site)} · ${name}`
      : path === "/faith-statement" ? `${t("信仰声明")} · ${name}`
      : path === "/submit" ? `${t("投稿")} · ${name}`
      : path === "/about" ? `${t("关于本站")} · ${name}`
      : path === "/" ? `${name}｜${t(catalogTitle)}` : name,
    description: site?.shortDescription ?? (path === "/faith-statement" ? faithStatements[locale].introduction : t(catalogDescription)),
    alternates: {
      canonical: `${publicOrigin}${localePath(path, locale)}`,
      languages: Object.fromEntries([...locales.map((lang) => [lang, `${publicOrigin}${localePath(path, lang)}`]), ["x-default", `${publicOrigin}${path}`]]),
    },
  };
}

export async function publicHome(search: Search, locale: Locale) {
  const params = homeSiteListParams({ get(name) {
    const value = search[name];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  } }, locale);
  const [settings, { items, total }, categories, tagGroups] = await Promise.all([
    getPublicSettings(), listSiteCards(parseSiteListParams(params)), getCategories(), getTagGroups(),
  ]);
  const requestKey = params.toString();
  return <HomeClient key={requestKey} settings={settings} categories={categories} tagGroups={tagGroups}
    initialResults={{ requestKey, sites: items, total, page: 1, error: "" }} />;
}

export async function publicAbout() {
  return <AboutContent settings={await getPublicSettings()} />;
}

export async function publicSubmission() {
  return <SuggestPage siteName={(await getPublicSettings()).siteName} />;
}

export async function publicFaithStatement() {
  return <FaithStatementContent siteName={(await getPublicSettings()).siteName} />;
}

async function detail(slug: string, locale: Locale): Promise<SiteDetail | null> {
  const raw = await getPublicSiteJson(slug, locale === defaultLocale ? undefined : locale);
  return raw ? JSON.parse(raw) as SiteDetail : null;
}

export async function publicDetail(slug: string, query: Search, locale: Locale) {
  const [site, categories, settings] = await Promise.all([detail(slug, locale), getCategories(), getPublicSettings()]);
  if (!site) notFound();
  const from = Array.isArray(query.from) ? query.from[0] : query.from;
  return <SiteDetailClient key={slug} initialSite={site} categories={categories} returnTo={catalogReturn(from, locale)} settings={settings} />;
}
