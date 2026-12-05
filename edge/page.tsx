import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HomeClient } from "@/components/home-client";
import { SiteDetailClient } from "@/components/site-detail-client";
import { AboutContent } from "@/components/about-client";
import { AdminAuthForm } from "@/components/admin-auth-form";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import type { SiteDetail } from "@/lib/types";
import type { InitialPage } from "./types";

const AdminPage = lazy(() => import("./admin"));
const subscribeToBrowser = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

async function fetchDetail(slug: string, signal: AbortSignal): Promise<SiteDetail | null> {
  const response = await fetch(`/api/v1/sites/${slug}?fresh=1`, { cache: "no-store", signal });
  const body = await response.json();
  if (response.status === 404) return null;
  if (!response.ok || !body.ok) throw new Error(body.error?.message ?? `HTTP ${response.status}`);
  return body.data;
}

export function PageView({ page, snapshot }: InitialPage) {
  const { settings, categories, tagGroups } = snapshot;
  const [site, setSite] = useState<SiteDetail | null>(page.kind === "detail" ? page.site : null);
  const [error, setError] = useState("");
  const browser = useSyncExternalStore(subscribeToBrowser, inBrowser, onServer);
  const search = useSearchParams();
  const from = search.get("from");
  const returnTo = from?.startsWith("/?") ? from : "/";
  const isDetail = page.kind === "detail" || page.kind === "detail-fallback";

  useEffect(() => {
    if (!isDetail) return;
    const controller = new AbortController();
    const { signal } = controller;
    const slug = window.location.pathname.split("/")[2];
    if (!slug) return;
    let pending = false;
    let loaded = page.kind === "detail";
    function refresh() {
      if (pending) return;
      pending = true;
      void fetchDetail(slug, signal).then((detail) => {
        if (signal.aborted) return;
        setSite(detail);
        loaded = Boolean(detail);
        setError(detail ? "" : "没有找到这个网站");
      }).catch((reason: Error) => {
        if (!signal.aborted && !loaded) setError(reason.message);
      }).finally(() => { pending = false; });
    }
    refresh();
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    const unsubscribe = subscribeToHealthChanges(refresh);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pageshow", onShow);
      unsubscribe();
      controller.abort();
    };
  }, [isDetail, page.kind]);

  useEffect(() => { if (isDetail && site) document.title = `${site.nameZh} · ${settings.siteName}`; }, [isDetail, site, settings.siteName]);

  if (page.kind === "admin") {
    const loading = <main className="detail-state" aria-busy="true" />;
    return browser ? <Suspense fallback={loading}><AdminPage /></Suspense> : loading;
  }
  if (page.kind === "home") return <HomeClient settings={settings} categories={categories} tagGroups={tagGroups} initialResults={snapshot.results} refreshOnMount />;
  if (page.kind === "about") return <AboutContent settings={settings} />;
  if (page.kind === "login") return <AdminAuthForm mode="login" siteName={settings.siteName} moderationOnly passwordChanged={search.get("passwordChanged") === "1"} />;
  if (site && !error) return <SiteDetailClient initialSite={site} categories={categories} returnTo={returnTo} settings={settings} refreshInClient={false} />;
  return <main className="detail-state"><Link href="/">返回导航</Link><p role="status">{error || "正在读取资源…"}</p></main>;
}
