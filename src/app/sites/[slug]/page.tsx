import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { SiteDetailClient } from "@/components/site-detail-client";
import { generatePublicMetadata, getPublicSettings } from "@/lib/public-settings";
import { getCategories, getSiteBySlug } from "@/lib/repositories/catalog";

// The SQLite-backed route reads the current catalog on navigation.
export const instant = false;
export const generateMetadata = generatePublicMetadata;

export default async function SitePage({ params, searchParams }: PageProps<"/sites/[slug]">) {
  const [{ slug }, query, settings] = await Promise.all([params, searchParams, getPublicSettings()]);
  const [site, categories] = await Promise.all([getSiteBySlug(slug), getCategories()]);
  if (!site) {
    return <div className="detail-state"><BrandMark name={settings.siteName} /><h1>没有找到这个资源</h1><p>没有找到这个网站</p><Link href="/">返回首页</Link></div>;
  }
  const requestedReturn = Array.isArray(query.from) ? query.from[0] : query.from;
  const returnTo = requestedReturn === "/" || requestedReturn?.startsWith("/?") ? requestedReturn : "/";
  return <SiteDetailClient key={slug} initialSite={site} categories={categories} returnTo={returnTo} settings={settings} />;
}
