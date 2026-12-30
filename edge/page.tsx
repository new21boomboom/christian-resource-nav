import { Discover } from "@/components/discovery";
import { PublicFooter } from "@/components/public-footer";
import { SuggestPage } from "@/components/suggest-page";
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { HomeClient } from "@/components/home-client";
import { DetailBackRow, SiteDetailClient } from "@/components/site-detail-client";
import { AboutContent } from "@/components/about-client";
import { FaithStatementContent } from "@/components/faith-statement-content";
import { AdminAuthForm } from "@/components/admin-auth-form";
import { LocaleProvider } from "@/lib/i18n/context";
import { catalogReturn, defaultLocale, localePath, splitLocalePath, type Locale } from "@/lib/i18n/locales";
import { brandName, publicText } from "@/lib/i18n/messages";
import { resourcePageTitle } from "@/lib/i18n/resource-name";
import { categoryPagePath } from "@/lib/category-pages";
import { CategoryPage } from "./category-page";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import type { SiteDetail } from "@/lib/types";
import type { InitialPage } from "./types";

const AdminPage = lazy(() => import("./admin"));
const subscribeToBrowser = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

async function fetchDetail(slug: string, locale: Locale, signal: AbortSignal): Promise<SiteDetail | null> {
  const response = await fetch(`/api/v1/sites/${encodeURIComponent(slug)}?fresh=1${locale === defaultLocale ? "" : `&lang=${locale}`}`, { cache: "no-store", signal });
  const body = await response.json();
  if (response.status === 404) return null;
  if (!response.ok || !body.ok) throw new Error(body.error?.message ?? `HTTP ${response.status}`);
  return body.data;
}

export function PageView(initial: InitialPage) {
  return <LocaleProvider value={initial.locale}><LocalizedPage {...initial} /></LocaleProvider>;
}

function LocalizedPage({ page, snapshot, locale, analytics }: InitialPage) {
  const t = publicText(locale);
  const { settings, categories, tagGroups } = snapshot;
  const [site, setSite] = useState<SiteDetail | null>(page.kind === "detail" ? page.site : null);
  const [error, setError] = useState("");
  const browser = useSyncExternalStore(subscribeToBrowser, inBrowser, onServer);
  const router = useRouter();
  const search = useSearchParams();
  const returnTo = catalogReturn(search.get("from"), locale);
  const isDetail = page.kind === "detail" || page.kind === "detail-fallback";
  const liveDetail = page.kind === "detail" && page.live;

  useEffect(() => {
    if (!isDetail) return;
    const controller = new AbortController();
    const { signal } = controller;
    const slug = splitLocalePath(window.location.pathname).path.split("/")[2];
    if (!slug) return;
    let pending = false;
    let loaded = page.kind === "detail";
    function refresh() {
      if (pending) return;
      pending = true;
      void fetchDetail(slug, locale, signal).then((detail) => {
        if (signal.aborted) return;
        setSite(detail);
        loaded = Boolean(detail);
        setError(detail ? "" : "没有找到这个网站");
      }).catch(() => {
        if (!signal.aborted && !loaded) setError("读取数据失败");
      }).finally(() => { pending = false; });
    }
    if (!liveDetail) refresh();
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    const unsubscribe = subscribeToHealthChanges(refresh, 5 * 60_000);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pageshow", onShow);
      unsubscribe();
      controller.abort();
    };
  }, [isDetail, page.kind, liveDetail, locale]);

  useEffect(() => { if (isDetail && site) document.title = resourcePageTitle(site, brandName(settings.siteName, locale)); }, [isDetail, site, settings.siteName, locale]);

  if (page.kind === "admin") {
    const loading = <main className="detail-state" aria-busy="true" />;
    return browser ? <Suspense fallback={loading}><AdminPage siteName={settings.siteName} analytics={analytics} /></Suspense> : loading;
  }
  if (page.kind === "home") return <HomeClient settings={settings} categories={categories} tagGroups={tagGroups} initialResults={snapshot.results} staticCatalog
    categoryHref={(id) => categoryPagePath(id, locale)} />;
  if (page.kind === "topic") return <div className="detail-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
    <PublicHeader name={settings.siteName} initialSearchValue="" categories={categories} selectedCategory={0}
      onSearchSubmit={(value) => router.push(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
      categoryHref={(id) => categoryPagePath(id, locale)} />
    <main className="guide-page">
      <DetailBackRow returnTo={localePath("/", locale)} />
      <Discover data={page.guide} />
    </main>
    <PublicFooter siteName={settings.siteName} />
  </div>;
  if (page.kind === "category") return <CategoryPage tagGroups={tagGroups} category={page.category} categories={categories} sites={page.sites}
    settings={settings} locale={locale} navigate={router.push} />;
  if (page.kind === "about") return <AboutContent settings={settings} />;
  if (page.kind === "submit") return <SuggestPage siteName={settings.siteName} />;
  if (page.kind === "faith-statement") return <FaithStatementContent siteName={settings.siteName} />;
  if (page.kind === "login") return <AdminAuthForm mode="login" siteName={settings.siteName} moderationOnly passwordChanged={search.get("passwordChanged") === "1"} />;
  if (site && !error) return <SiteDetailClient related={page.kind === "detail" ? page.related : undefined} initialSite={site} categories={categories} returnTo={returnTo} settings={settings} refreshInClient={false}
    categoryHref={(id) => categories.some((category) => category.id === id) ? categoryPagePath(id, locale) : null} />;
  return <div className="detail-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
    <PublicHeader name={settings.siteName} initialSearchValue="" categories={categories} selectedCategory={0}
      onSearchSubmit={(value) => router.push(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
      categoryHref={(id) => categoryPagePath(id, locale)} />
    <main className="detail-state detail-fallback"><Link href={returnTo}>{t("返回")}</Link><p role="status">{t(error || "正在读取资源…")}</p></main>
  </div>;
}
