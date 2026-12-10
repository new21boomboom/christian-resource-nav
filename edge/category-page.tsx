import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { PublicHeader } from "@/components/public-header";
import { SiteCard } from "@/components/site-card";
import { categoryPagePath, categoryPageTitle } from "@/lib/category-pages";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { publicText } from "@/lib/i18n/messages";
import type { Category, SiteCardData, SiteSettings } from "@/lib/types";

export function CategoryDirectory({ categories, locale }: { categories: Category[]; locale: Locale }) {
  const t = publicText(locale);
  return <nav className="category-directory" aria-label={t("资源分类")}>
    {categories.map((category) => {
      const href = categoryPagePath(category.id, locale);
      return href && <Link key={category.id} href={href}>{t(category.name)}</Link>;
    })}
  </nav>;
}

export function CategoryPage({ category, categories, sites, settings, locale, navigate }: {
  category: Category;
  categories: Category[];
  sites: SiteCardData[];
  settings: SiteSettings;
  locale: Locale;
  navigate: (href: string) => void;
}) {
  const t = publicText(locale);
  return <div className="public-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
    <PublicHeader name={settings.siteName} initialSearchValue="" categories={categories} selectedCategory={category.id}
      onSearchSubmit={(value) => navigate(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
      onCategory={(id) => navigate(categoryPagePath(id, locale) ?? localePath(`/?category=${id}`, locale))} />
    <main className="catalog-shell category-page">
      <Link className="back-link" href={localePath("/", locale)}>{t("返回导航")}</Link>
      <h1><CategoryIcon name={category.icon} size={25} />{categoryPageTitle(category.id, locale) ?? t(category.name)}</h1>
      <p>{t(category.description)}</p>
      <div className="card-grid">
        {sites.map((site, index) => <SiteCard key={site.id} site={site} eagerLogo={index < 4} showStatus={false} />)}
      </div>
      <CategoryDirectory categories={categories} locale={locale} />
    </main>
  </div>;
}
