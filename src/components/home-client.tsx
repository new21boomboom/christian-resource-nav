"use client";

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { defaultLocale, localePath } from "@/lib/i18n/locales";
import { verses } from "@/lib/i18n/messages";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";
import { BottomNav } from "@/components/bottom-nav";
import { BrandMark } from "@/components/brand-mark";
import { PublicHeader } from "@/components/public-header";
import { SiteCard } from "@/components/site-card";
import { getCatalogSnapshot, rememberCatalog, subscribeToCatalogHistory, type CatalogResults } from "@/lib/catalog-history";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import { isMainlandFilter, mainlandAccessLabels, mainlandFromLegacy } from "@/lib/site-status";
import { homeSiteListParams } from "@/lib/site-list-params";
import type { Category, SiteSettings, SiteCardData, TagGroup } from "@/lib/types";


async function getData<T>(url: string, signal: AbortSignal): Promise<{ data: T; meta?: Record<string, number> }> {
  const response = await fetch(url, { signal });
  const body = await response.json();
  if (!response.ok || !body.ok) throw new Error(body.error?.message || "读取数据失败");
  return body;
}

const getServerSnapshot = () => undefined;
const mainlandFilterOptions = ["ACCESSIBLE", "PARTIAL", "INACCESSIBLE", "OTHER"] as const;

export function HomeClient({ settings, categories, tagGroups, initialResults, refreshOnMount = false }: {
  settings: SiteSettings;
  categories: Category[];
  tagGroups: TagGroup[];
  initialResults: CatalogResults;
  refreshOnMount?: boolean;
}) {
  const locale = useLocale();
  const t = usePublicText();
  const pathname = localePath(usePathname(), locale);
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);
  const filtersRef = useRef<HTMLDialogElement>(null);
  const closeFiltersRef = useRef<HTMLButtonElement>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const [fetchedResults, setResults] = useState<CatalogResults>();
  const requestKey = homeSiteListParams(searchParams, locale).toString();
  const snapshot = useSyncExternalStore(subscribeToCatalogHistory, getCatalogSnapshot, getServerSnapshot);
  const restored = snapshot?.results.requestKey === requestKey ? snapshot : undefined;
  const results = fetchedResults?.requestKey === requestKey ? fetchedResults : restored?.results ?? initialResults;
  const loading = results.requestKey !== requestKey;
  const { sites, total, error } = loading ? { sites: [], total: 0, error: "" } : results;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const fetchOnMount = refreshOnMount || loading;

  const selectedCategory = Number(searchParams.get("category")) || 0;
  const selectedTags = useMemo(
    () => (searchParams.get("tags") || "").split(",").map(Number).filter(Boolean),
    [searchParams],
  );
  const mainlandParam = searchParams.get("mainlandAccess");
  const legacyAvailability = isMainlandFilter(mainlandParam) ? null : searchParams.get("availability");
  const mainlandAccess = isMainlandFilter(mainlandParam) ? mainlandParam : null;
  const selectedMainlandChip = mainlandAccess ?? (
    legacyAvailability === "DIRECT" || legacyAvailability === "PARTIAL" || legacyAvailability === "BLOCKED"
      ? mainlandFromLegacy(legacyAvailability)
      : legacyAvailability
  );
  const sort = searchParams.get("sort") || "curated";
  const filtersExpanded = searchParams.get("more") === "1";
  const hasFilters = Boolean(searchParams.get("q") || selectedCategory || selectedTags.length || mainlandAccess || legacyAvailability);
  const currentQuery = searchParams.toString();
  const returnTo = currentQuery ? `${pathname}?${currentQuery}` : pathname;

  useEffect(() => {
    // During static hydration, the pre-rendered URL is still visible to React.
    if (refreshOnMount && homeSiteListParams(new URLSearchParams(window.location.search), locale).toString() !== requestKey) return;

    const controller = new AbortController();
    let pending = false;
    async function refresh(showError = false, fresh = false) {
      if (pending) return;
      pending = true;
      try {
        const query = `${requestKey}&view=cards${fresh || refreshOnMount ? "&fresh=1" : ""}`;
        const result = await getData<SiteCardData[]>(`/api/v1/sites?${query}`, controller.signal);
        if (!controller.signal.aborted) {
          setResults({ requestKey, sites: result.data, total: result.meta?.total ?? result.data.length, error: "" });
        }
      } catch {
        if (!controller.signal.aborted && showError) {
          setResults((previous) => refreshOnMount && (previous?.requestKey === requestKey || initialResults.requestKey === requestKey)
            ? previous
            : { requestKey, sites: [], total: 0, error: "读取数据失败" });
        }
      } finally {
        pending = false;
      }
    }
    if (fetchOnMount) void refresh(true);
    const unsubscribe = subscribeToHealthChanges(() => void refresh(false, true));
    const onShow = (event: PageTransitionEvent) => { if (event.persisted && refreshOnMount) void refresh(false, true); };
    window.addEventListener("pageshow", onShow);
    return () => { controller.abort(); unsubscribe(); window.removeEventListener("pageshow", onShow); };
  }, [requestKey, fetchOnMount, refreshOnMount, initialResults.requestKey]);

  useLayoutEffect(() => {
    if (restored) window.scrollTo({ top: restored.scrollY, behavior: "instant" });
  }, [restored]);

  function rememberList(href: string) {
    rememberCatalog(href, results);
  }

  function replaceParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history.replaceState(null, "", `${pathname}${next.size ? `?${next}` : ""}`);
  }

  function toggleTag(group: TagGroup, tagId: number) {
    let next = selectedTags.includes(tagId)
      ? selectedTags.filter((id) => id !== tagId)
      : [...selectedTags, tagId];
    if (group.selectionMode === "single" && !selectedTags.includes(tagId)) {
      const groupIds = new Set(group.tags.map((tag) => tag.id));
      next = [...selectedTags.filter((id) => !groupIds.has(id)), tagId];
    }
    replaceParams({ tags: next.length ? next.join(",") : null });
  }

  function focusSearch() {
    searchRef.current?.focus();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    searchRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
  }

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    function closeOnDesktop() {
      if (!mobile.matches) filtersRef.current?.close();
    }
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  function openFilters(event: MouseEvent<HTMLButtonElement>) {
    const dialog = filtersRef.current;
    if (!dialog || dialog.open) return;
    filterTrigger.current = event.currentTarget;
    dialog.showModal();
    closeFiltersRef.current?.focus({ preventScroll: true });
    setFiltersOpen(true);
  }

  function restoreFilterFocus() {
    setFiltersOpen(false);
    if (filterTrigger.current?.getClientRects().length) {
      filterTrigger.current.focus({ preventScroll: true });
    }
  }

  const sourceGroup = tagGroups.find((group) => group.name === "来源性质");
  const groupsWithoutSource = tagGroups.filter((group) => group.name !== "来源性质");
  const leadingTagGroups = groupsWithoutSource.slice(0, 3);
  const trailingTagGroups = groupsWithoutSource.slice(3);
  const collapsedFilterRows = [
    ...leadingTagGroups.map((group) => ({ type: "tags" as const, group })),
    { type: "availability" as const },
  ];
  const expandedFilterRows = [
    ...leadingTagGroups.map((group) => ({ type: "tags" as const, group })),
    { type: "availability" as const },
    ...trailingTagGroups.map((group) => ({ type: "tags" as const, group })),
    ...(sourceGroup ? [{ type: "tags" as const, group: sourceGroup }] : []),
  ];
  const visibleFilterRows = filtersExpanded ? expandedFilterRows : collapsedFilterRows;
  const hiddenFiltersSelected = Boolean(
    trailingTagGroups.some((group) => group.tags.some((tag) => selectedTags.includes(tag.id)))
    || sourceGroup?.tags.some((tag) => selectedTags.includes(tag.id)),
  );
  const hasMoreFilterRows = expandedFilterRows.length > collapsedFilterRows.length;

  const filterPanel = (
    <div className="filter-panel-inner">
      {visibleFilterRows.map((row) => {
        if (row.type === "availability") {
          const isActionRow = !filtersExpanded;
          return (
            <section className="filter-group" key="availability">
              <h3>{t("可否直连")}</h3>
              <div className="filter-row-content">
                <div className="chip-list">
                  {mainlandFilterOptions.map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={selectedMainlandChip === value ? "chip active" : "chip"}
                      aria-pressed={selectedMainlandChip === value}
                      onClick={() => replaceParams({ mainlandAccess: selectedMainlandChip === value ? null : value, availability: null })}
                    >
                      {t(value === "OTHER" ? "其它" : mainlandAccessLabels[value])}
                    </button>
                  ))}
                </div>
                {isActionRow && (
                  <div className="filter-row-actions">
                    {hasFilters && (
                      <button type="button" className="clear-filters" onClick={() => window.history.replaceState(null, "", pathname)}>{t("清除全部筛选")}</button>
                    )}
                    {hasMoreFilterRows && (
                      <button
                        type="button"
                        className="expand-filters"
                        aria-expanded={filtersExpanded}
                        onClick={() => replaceParams({ more: "1" })}
                      >
                        {t("查看更多")}{hiddenFiltersSelected ? ` · ${t("已选择")}` : ""}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        }
        const { group } = row;
        const isActionRow = filtersExpanded && group.name === "来源性质";
        return (
          <section className="filter-group" key={group.id}>
            <h3>{t(group.name)}</h3>
            <div className="filter-row-content">
              <div className="chip-list">
                {group.tags.map((tag) => (
                  <button
                    type="button"
                    key={tag.id}
                    className={selectedTags.includes(tag.id) ? "chip active" : "chip"}
                    aria-pressed={selectedTags.includes(tag.id)}
                    onClick={() => toggleTag(group, tag.id)}
                  >
                    {t(tag.name)}
                  </button>
                ))}
              </div>
              {isActionRow && (
                <div className="filter-row-actions">
                  {hasFilters && (
                    <button type="button" className="clear-filters" onClick={() => window.history.replaceState(null, "", pathname)}>{t("清除全部筛选")}</button>
                  )}
                  {hasMoreFilterRows && (
                    <button
                      type="button"
                      className="expand-filters"
                      aria-expanded={filtersExpanded}
                      onClick={() => replaceParams({ more: filtersExpanded ? null : "1" })}
                    >
                      {filtersExpanded ? t("收起标签") : `${t("查看更多")}${hiddenFiltersSelected ? ` · ${t("已选择")}` : ""}`}
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );

  return (
    <div className="public-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
      <PublicHeader
        key={searchParams.get("q") || ""}
        name={settings.siteName}
        initialSearchValue={searchParams.get("q") || ""}
        searchInputRef={searchRef}
        onSearchSubmit={(value) => replaceParams({ q: value.trim() || null })}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategory={(categoryId) => replaceParams({ category: categoryId && categoryId !== selectedCategory ? String(categoryId) : null })}
      />
      <main>
        <div className="catalog-shell">
          <section className="catalog-content">
            <div className="desktop-filters">{filterPanel}</div>
            <div className="mobile-filter-bar">
              <button type="button" onClick={openFilters} aria-haspopup="dialog" aria-controls="mobile-filters" aria-expanded={filtersOpen}><Filter size={17} aria-hidden="true" />{t("筛选")}{hasFilters ? ` · ${t("已选择")}` : ""}</button>
              <select value={sort} onChange={(event) => replaceParams({ sort: event.target.value })} aria-label={t("排序方式")}>
                <option value="curated">{t("编辑排序")}</option><option value="newest">{t("最近收录")}</option><option value="checked">{t("最近探测")}</option><option value="name">{t("名称排序")}</option>
              </select>
            </div>

            <section className="site-list-section">
              <div className="list-toolbar">
                <div><span>{t("资源库").toUpperCase()}</span><h2>{t(hasFilters ? "筛选结果" : "全部资源")}</h2></div>
                <div className="list-actions"><strong>{total}</strong>{` ${t(locale === "en" && total === 1 ? "个结果（单数）" : "个结果")}`}
                  <select value={sort} onChange={(event) => replaceParams({ sort: event.target.value })} aria-label={t("排序方式")}>
                    <option value="curated">{t("编辑排序")}</option><option value="newest">{t("最近收录")}</option><option value="checked">{t("最近探测")}</option><option value="name">{t("名称排序")}</option>
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="card-grid loading-grid" aria-hidden="true">{Array.from({ length: 6 }).map((_, index) => <div className="skeleton" key={index} />)}</div>
              ) : error ? (
                <div className="empty-state"><strong>{t("暂时没有读到资源")}</strong><p>{t(error)}</p></div>
              ) : sites.length ? (
                <div className="card-grid">{sites.map((site, index) => <SiteCard site={site} eagerLogo={index < 4} returnTo={returnTo} onOpen={rememberList} key={site.id} />)}</div>
              ) : (
                <div className="empty-state"><strong>{t("没有找到匹配资源")}</strong><p>{t("试试减少筛选条件，或换一个关键词。")}</p><button type="button" onClick={() => window.history.replaceState(null, "", pathname)}>{t("清除筛选")}</button></div>
              )}
            </section>
          </section>
        </div>
      </main>

      <footer className="public-footer">
        <div><BrandMark name={settings.siteName} compact /><p>{verses[locale].love.join(locale === defaultLocale ? "--" : " — ")}</p></div>
        <div><a href="/api/v1/openapi">{t("开放API")}</a><a href={localePath("/about", locale)}>{t("关于本站")}</a></div>
      </footer>

      <dialog
        id="mobile-filters"
        ref={filtersRef}
        className="filter-drawer"
        aria-labelledby="mobile-filters-title"
        onClose={restoreFilterFocus}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className="filter-drawer-content">
          <header className="filter-mobile-title">
            <h2 id="mobile-filters-title">{t("筛选资源")}</h2>
            <button ref={closeFiltersRef} type="button" onClick={() => filtersRef.current?.close()} aria-label={t("关闭筛选")}><X aria-hidden="true" /></button>
          </header>
          {filterPanel}
        </div>
      </dialog>
      <BottomNav onSearch={focusSearch} onFilters={openFilters} filtersOpen={filtersOpen} />
    </div>
  );
}
