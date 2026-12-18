import { useEffect, useState } from "react";
import { PublicFooter } from "@/components/public-footer";
import { homeSiteListParams } from "@/lib/site-list-params";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { PublicHeader } from "@/components/public-header";
import { SiteCard } from "@/components/site-card";
import { categoryPagePath, categoryPageTitle } from "@/lib/category-pages";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { publicText } from "@/lib/i18n/messages";
import type { Category, SiteCardData, SiteSettings } from "@/lib/types";

export function CategoryPage({ category, categories, sites, settings, locale, navigate }: {
  category: Category;
  categories: Category[];
  sites: SiteCardData[];
  settings: SiteSettings;
  locale: Locale;
  navigate: (href: string) => void;
}) {
  const t = publicText(locale);
  const [cards, setCards] = useState(sites);
  useEffect(() => {
    const query = homeSiteListParams(new URLSearchParams({ category: String(category.id) }), locale);
    query.set("view", "cards");
    let controller: AbortController | undefined;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const next = new Map<number, SiteCardData>();
      try {
        for (let page = 1; ; page++) {
          const response = await fetch(`/api/v1/sites?${query}&page=${page}&fresh=1`, { signal, cache: "no-store" });
          if (!response.ok) return;
          const body = await response.json();
          if (!body.ok || !body.meta || body.meta.page !== page || !Array.isArray(body.data)) return;
          for (const site of body.data) next.set(site.id, site);
          if (page >= body.meta.totalPages) {
            if (!signal.aborted && next.size === body.meta.total) setCards([...next.values()]);
            return;
          }
        }
      } catch {
        // Keep the static catalog or the last complete refresh on network errors.
      }
    }
    void refresh();
    const unsubscribe = subscribeToHealthChanges(refresh, 300_000);
    return () => { controller?.abort(); unsubscribe(); };
  }, [category.id, locale]);
  return <div className="public-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
    <PublicHeader name={settings.siteName} initialSearchValue="" categories={categories} selectedCategory={category.id}
      onSearchSubmit={(value) => navigate(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
      categoryHref={(id) => categoryPagePath(id, locale)}
      onCategory={(id) => navigate(categoryPagePath(id, locale) ?? localePath(`/?category=${id}`, locale))} />
    <main className="catalog-shell category-page">
      <Link className="back-link" href={localePath("/", locale)}>{t("返回导航")}</Link>
      <h1><CategoryIcon name={category.icon} size={25} />{categoryPageTitle(category.id, locale) ?? t(category.name)}</h1>
      <p>{t(category.description)}</p>
      <div className="card-grid">
        {cards.map((site, index) => <SiteCard key={site.id} site={site} eagerLogo={index < 4} />)}
      </div>
    </main>
    <PublicFooter siteName={settings.siteName} />
  </div>;
}
