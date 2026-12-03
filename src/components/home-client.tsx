"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Filter, Sparkles, X } from "lucide-react";
import { BottomNav } from "@/components/bottom-nav";
import { BrandMark } from "@/components/brand-mark";
import { PublicHeader } from "@/components/public-header";
import { SiteCard } from "@/components/site-card";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import { isMainlandFilter } from "@/lib/site-status";
import { homeSiteListParams } from "@/lib/site-list-params";
import type { Category, SiteSettings, SiteSummary, TagGroup } from "@/lib/types";


async function getData<T>(url: string, signal: AbortSignal): Promise<{ data: T; meta?: Record<string, number> }> {
  const response = await fetch(url, { cache: "no-store", signal });
  const body = await response.json();
  if (!response.ok || !body.ok) throw new Error(body.error?.message || "读取数据失败");
  return body;
}

type Results = { requestKey: string; sites: SiteSummary[]; total: number; error: string };

export function HomeClient({ settings, categories, tagGroups, initialResults }: {
  settings: SiteSettings;
  categories: Category[];
  tagGroups: TagGroup[];
  initialResults: Results;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);
  const [results, setResults] = useState(initialResults);
  const requestKey = homeSiteListParams(searchParams).toString();
  const loading = results.requestKey !== requestKey;
  const { sites, total, error } = loading ? { sites: [], total: 0, error: "" } : results;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectedCategory = Number(searchParams.get("category")) || 0;
  const selectedTags = useMemo(
    () => (searchParams.get("tags") || "").split(",").map(Number).filter(Boolean),
    [searchParams],
  );
  const mainlandParam = searchParams.get("mainlandAccess");
  const legacyAvailability = isMainlandFilter(mainlandParam) ? null : searchParams.get("availability");
  const mainlandAccess = isMainlandFilter(mainlandParam) ? mainlandParam : null;
  const selectedMainlandChip = mainlandAccess ?? (legacyAvailability === "DIRECT" ? "ACCESSIBLE" : legacyAvailability);
  const sort = searchParams.get("sort") || "curated";
  const filtersExpanded = searchParams.get("more") === "1";
  const hasFilters = Boolean(searchParams.get("q") || selectedCategory || selectedTags.length || mainlandAccess || legacyAvailability);
  const currentQuery = searchParams.toString();
  const returnTo = currentQuery ? `${pathname}?${currentQuery}` : pathname;

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh(showError = false) {
      if (pending) return;
      pending = true;
      try {
        const result = await getData<SiteSummary[]>(`/api/v1/sites?${requestKey}`, controller.signal);
        if (!controller.signal.aborted) {
          setResults({ requestKey, sites: result.data, total: result.meta?.total ?? result.data.length, error: "" });
        }
      } catch (reason) {
        if (!controller.signal.aborted && showError) {
          setResults({ requestKey, sites: [], total: 0, error: reason instanceof Error ? reason.message : "读取网站失败" });
        }
      } finally {
        pending = false;
      }
    }
    if (loading) void refresh(true);
    const unsubscribe = subscribeToHealthChanges(() => void refresh());
    return () => { controller.abort(); unsubscribe(); };
  }, [requestKey, loading]);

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
    searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const featured = !hasFilters ? sites.filter((site) => site.featured).slice(0, 4) : [];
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
      <div className="filter-mobile-title">
        <strong>筛选资源</strong>
        <button type="button" onClick={() => setFiltersOpen(false)} aria-label="关闭筛选"><X /></button>
      </div>
      {visibleFilterRows.map((row) => {
        if (row.type === "availability") {
          const isActionRow = !filtersExpanded;
          return (
            <section className="filter-group" key="availability">
              <h3>大陆访问</h3>
              <div className="filter-row-content">
                <div className="chip-list">
                  {([
                    ["ACCESSIBLE", "可直接访问"],
                    ["OTHER", "其它"],
                  ] as const).map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      className={selectedMainlandChip === value ? "chip active" : "chip"}
                      onClick={() => replaceParams({ mainlandAccess: selectedMainlandChip === value ? null : value, availability: null })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {isActionRow && (
                  <div className="filter-row-actions">
                    {hasFilters && (
                      <button type="button" className="clear-filters" onClick={() => window.history.replaceState(null, "", pathname)}>
                        清除全部筛选
                      </button>
                    )}
                    {hasMoreFilterRows && (
                      <button
                        type="button"
                        className="expand-filters"
                        aria-expanded={filtersExpanded}
                        onClick={() => replaceParams({ more: "1" })}
                      >
                        查看更多{hiddenFiltersSelected ? " · 已选择" : ""}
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
            <h3>{group.name}</h3>
            <div className="filter-row-content">
              <div className="chip-list">
                {group.tags.map((tag) => (
                  <button
                    type="button"
                    key={tag.id}
                    className={selectedTags.includes(tag.id) ? "chip active" : "chip"}
                    onClick={() => toggleTag(group, tag.id)}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
              {isActionRow && (
                <div className="filter-row-actions">
                  {hasFilters && (
                    <button type="button" className="clear-filters" onClick={() => window.history.replaceState(null, "", pathname)}>
                      清除全部筛选
                    </button>
                  )}
                  {hasMoreFilterRows && (
                    <button
                      type="button"
                      className="expand-filters"
                      aria-expanded={filtersExpanded}
                      onClick={() => replaceParams({ more: filtersExpanded ? null : "1" })}
                    >
                      {filtersExpanded ? "收起标签" : `查看更多${hiddenFiltersSelected ? " · 已选择" : ""}`}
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
              <button type="button" onClick={() => setFiltersOpen(true)}><Filter size={17} />筛选{hasFilters ? " · 已选择" : ""}</button>
              <select value={sort} onChange={(event) => replaceParams({ sort: event.target.value })} aria-label="排序方式">
                <option value="curated">编辑排序</option><option value="newest">最近收录</option><option value="checked">最近探测</option><option value="name">名称排序</option>
              </select>
            </div>

            {featured.length > 0 && (
              <section className="featured-section">
                <div className="section-title"><div><span>Editor&apos;s Picks</span><h2>编辑推荐</h2></div><Sparkles /></div>
                <div className="featured-grid">{featured.map((site) => <SiteCard site={site} eagerLogo returnTo={returnTo} key={site.id} />)}</div>
              </section>
            )}

            <section className="site-list-section">
              <div className="list-toolbar">
                <div><span>RESOURCE LIBRARY</span><h2>{hasFilters ? "筛选结果" : "全部资源"}</h2></div>
                <div className="list-actions"><strong>{total}</strong> 个结果
                  <select value={sort} onChange={(event) => replaceParams({ sort: event.target.value })} aria-label="排序方式">
                    <option value="curated">编辑排序</option><option value="newest">最近收录</option><option value="checked">最近探测</option><option value="name">名称排序</option>
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="card-grid loading-grid" aria-hidden="true">{Array.from({ length: 6 }).map((_, index) => <div className="skeleton" key={index} />)}</div>
              ) : error ? (
                <div className="empty-state"><strong>暂时没有读到资源</strong><p>{error}</p></div>
              ) : sites.length ? (
                <div className="card-grid">{sites.map((site, index) => <SiteCard site={site} eagerLogo={!featured.length && index < 4} returnTo={returnTo} key={site.id} />)}</div>
              ) : (
                <div className="empty-state"><strong>没有找到匹配资源</strong><p>试试减少筛选条件，或换一个关键词。</p><button type="button" onClick={() => window.history.replaceState(null, "", pathname)}>清除筛选</button></div>
              )}
            </section>
          </section>
        </div>
      </main>

      <footer className="public-footer">
        <div><BrandMark name={settings.siteName} compact /><p>亲爱的，我们应当彼此相爱，因为爱是从神那里来的。凡是爱人的，都是从神生的，并且认识神。--约翰一书 4:7</p></div>
        <div><a href="/api/v1/openapi">开放API</a><a href="/about">关于本站</a></div>
      </footer>

      {filtersOpen && <div className="filter-drawer"><button className="drawer-backdrop" onClick={() => setFiltersOpen(false)} aria-label="关闭筛选" />{filterPanel}</div>}
      <BottomNav onSearch={focusSearch} onCategories={() => setFiltersOpen(true)} />
    </div>
  );
}
