import { GuideLinks, type GuideLink } from "@/components/discovery";
import { categoryOrders } from "./catalog-snapshot";
import { ArrowUp, Filter, Info, Search, X } from "lucide-react";
import { mainlandAccessLabels } from "@/lib/site-status";
import { PublicFooter } from "@/components/public-footer";
import { CategoryIcon } from "@/components/category-icon";
import { PublicHeader } from "@/components/public-header";
import { SiteCard } from "@/components/site-card";
import { categoryPagePath, categoryPageTitle } from "@/lib/category-pages";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { publicText } from "@/lib/i18n/messages";
import type { Category, SiteCardData, SiteSettings, TagGroup } from "@/lib/types";

export function CategoryPage({ guides, tagGroups, category, categories, sites, settings, locale, navigate }: {
  guides?: GuideLink[];
  tagGroups: TagGroup[];
  category: Category;
  categories: Category[];
  sites: SiteCardData[];
  settings: SiteSettings;
  locale: Locale;
  navigate: (href: string) => void;
}) {
  const t = publicText(locale);
  const groups = tagGroups.filter(group => group.name !== "来源性质");
  const extra = [...groups.slice(3), ...tagGroups.filter(group => group.name === "来源性质")];
  const tagRow = (group: TagGroup) => (
    <section key={group.id} className="filter-group" data-single={group.selectionMode === "single"}>
      <h3>{t(group.name)}</h3>
      <div className="filter-row-content"><div className="chip-list">
        {group.tags.map(tag => <button key={tag.id} type="button" className="chip" data-tag={tag.id} aria-pressed="false">{t(tag.name)}</button>)}
      </div></div>
    </section>
  );
  return <div className="public-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
    <PublicHeader name={settings.siteName} initialSearchValue="" categories={categories} selectedCategory={category.id}
      onSearchSubmit={(value) => navigate(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
      categoryHref={(id) => categoryPagePath(id, locale)} />
    <main className="catalog-shell category-page">
      <div className="desktop-filters">
        <div className="filter-panel-inner">
          {groups.slice(0, 3).map(tagRow)}
          <section className="filter-group">
            <h3>{t("可否直连")}</h3>
            <div className="filter-row-content">
              <div className="chip-list">
                {(["ACCESSIBLE", "PARTIAL", "INACCESSIBLE", "OTHER"] as const).map(value =>
                  <button key={value} type="button" className="chip" data-mainland={value} aria-pressed="false">
                    {t(value === "OTHER" ? "其它" : mainlandAccessLabels[value])}
                  </button>)}
              </div>
              <div className="filter-row-actions">
                <button type="button" className="clear-filters" hidden>{t("清除全部筛选")}</button>
                <button type="button" className="expand-filters" aria-expanded="false" aria-controls="extra-tags"
                  data-more={t("查看更多")} data-less={t("收起标签")}>{t("查看更多")}</button>
              </div>
            </div>
          </section>
          <div id="extra-tags" hidden>{extra.map(tagRow)}</div>
        </div>
      </div>
      <div className="category-heading">
        <h1><CategoryIcon name={category.icon} size={25} />{categoryPageTitle(category.id, locale) ?? t(category.name)}</h1>
        <div className="category-tools list-actions">
          <span role="status" data-singular={t("个结果（单数）")} data-plural={t("个结果")}><strong>{sites.length}</strong> {t("个结果")}</span>
          <select aria-label={t("排序方式")} data-orders={categoryOrders(sites)}>
            <option value="curated">{t("编辑排序")}</option>
            <option value="newest">{t("最近收录")}</option>
            <option value="checked">{t("最近探测")}</option>
            <option value="name">{t("名称排序")}</option>
          </select>
        </div>
        <button type="button" className="mobile-filter-button" aria-haspopup="dialog" aria-controls="mobile-filters" aria-expanded="false">
          <Filter size={14} aria-hidden="true" />{t("筛选")}<span hidden>· {t("已选择")}</span>
        </button>
      </div>
      <p>{t(category.description)}</p>
      {guides?.length ? <div style={{ marginBottom: 18 }}><GuideLinks links={guides} /></div> : null}
      <dialog className="filter-drawer" id="mobile-filters" aria-labelledby="mobile-filters-title">
        <div className="filter-drawer-content">
          <header className="filter-mobile-title">
            <h2 id="mobile-filters-title">{t("筛选资源")}</h2>
            <button type="button" aria-label={t("关闭筛选")}><X aria-hidden="true" /></button>
          </header>
        </div>
      </dialog>
      <div className="card-grid">
        {sites.map((site, index) => <SiteCard key={site.id} site={site} eagerLogo={index < 4} />)}
      </div>
    </main>
    <PublicFooter siteName={settings.siteName} />
    <nav className="bottom-nav" aria-label={t("移动端导航")}>
      <button type="button" data-scroll-top aria-label={t("回到页面顶部")}><ArrowUp aria-hidden="true" /><span>{t("回到顶部")}</span></button>
      <button type="button" aria-haspopup="dialog" aria-controls="mobile-filters" aria-expanded="false">
        <Filter aria-hidden="true" /><span>{t("筛选")}</span>
      </button>
      <button type="button" data-focus-search><Search aria-hidden="true" /><span>{t("搜索")}</span></button>
      <a href={localePath("/about", locale)}><Info aria-hidden="true" /><span>{t("关于")}</span></a>
    </nav>
  </div>;
}
