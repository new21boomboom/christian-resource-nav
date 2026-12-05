"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink, ShieldCheck, Smartphone, Tags } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CategoryIcon } from "@/components/category-icon";
import { PublicHeader } from "@/components/public-header";
import { SiteComments } from "@/components/site-comments";
import { HealthIndicator, StatusTime } from "@/components/health-indicator";
import { canReturnToCatalog, markCatalogDetail } from "@/lib/catalog-history";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import { mainlandAccessLabels } from "@/lib/site-status";
import type { Category, SiteDetail, SiteSettings } from "@/lib/types";

export function SiteDetailClient({ initialSite, categories, returnTo, settings, refreshInClient = true }: {
  initialSite: SiteDetail;
  categories: Category[];
  returnTo: string;
  settings: SiteSettings;
  refreshInClient?: boolean;
}) {
  const router = useRouter();
  const [updatedSite, setUpdatedSite] = useState<SiteDetail>();
  const site = updatedSite?.updatedAt === initialSite.updatedAt ? updatedSite : initialSite;
  const { slug } = initialSite;

  useLayoutEffect(markCatalogDetail, [slug]);

  useEffect(() => {
    if (!refreshInClient) return;
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch(`/api/v1/sites/${encodeURIComponent(slug)}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const body = await response.json() as { ok: boolean; data: SiteDetail };
        if (body.ok && !controller.signal.aborted) setUpdatedSite(body.data);
      } catch {
        // Keep the rendered resource if a background refresh fails.
      } finally {
        pending = false;
      }
    }
    const unsubscribe = subscribeToHealthChanges(() => void refresh());
    return () => { controller.abort(); unsubscribe(); };
  }, [slug, refreshInClient]);

  // The iPraise website automatically opens the App Store on Apple mobile devices.
  const websiteOpensInNewTab = site.slug !== "zanmei-ipraise";
  const categoryFrom = Number(new URL(returnTo, "http://local.invalid").searchParams.get("category"));
  const selectedCategory = site.categories.some(({ id }) => id === categoryFrom) ? categoryFrom : site.category.id;

  return (
    <div className="detail-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
      <PublicHeader
        name={settings.siteName}
        initialSearchValue=""
        onSearchSubmit={(value) => router.push(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/")}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategory={(categoryId) => router.push(categoryId ? `/?category=${categoryId}` : "/")}
      />
      <main>
        <div className="detail-back-row">
          <Link href={returnTo} prefetch={false} className="back-link" onNavigate={(event) => {
            if (!canReturnToCatalog(returnTo)) return;
            event.preventDefault();
            router.back();
          }}><ArrowLeft size={17} />返回导航</Link>
        </div>
        <section className="detail-hero" style={{ "--category-color": site.category.color } as React.CSSProperties}>
          <div className="detail-logo" style={{ color: site.category.color, background: `${site.category.color}18` }}>
            {site.logoPath ? <img src={site.logoPath} alt="" /> : <span>{site.nameZh.slice(0, 1)}</span>}
          </div>
          <div className="detail-heading">
            <span className="detail-category"><CategoryIcon name={site.category.icon} size={17} />{site.category.name}</span>
            <h1>{site.nameZh}</h1>
            {site.nameOriginal && <h2>{site.nameOriginal}</h2>}
            <p>{site.shortDescription}</p>
          </div>
          <a
            className="visit-button"
            href={site.url}
            target={websiteOpensInNewTab ? "_blank" : undefined}
            rel="noopener noreferrer"
          >
            前往官方网站<ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </section>
        <div className="detail-grid">
          <article className="detail-content">
            <section>
              <span className="section-kicker">ABOUT THIS RESOURCE</span>
              <h2>资源介绍</h2>
              <p>{site.description.split(/\[([^\]\r\n]+)\]\((https?:\/\/[^\s)]+)\)/g).map((part, index, parts) => {
                if (index % 3 === 0) return part;
                if (index % 3 === 2) return null;
                return <a key={index} className="resource-description-link" href={parts[index + 1]} target="_blank" rel="noopener noreferrer">{part}</a>;
              })}</p>
              {site.imagePath && (
                <figure className="resource-figure">
                  <img src={site.imagePath} alt={`${site.nameZh}的资源配图`} loading="lazy" decoding="async" />
                  {site.imagePath === "/site-images/otago-theology.webp" && (
                    <figcaption>
                      图片：<a href="https://commons.wikimedia.org/wiki/File:Clocktower%2C_University_of_Otago%2C_Dunedin_2024.jpg" target="_blank" rel="noopener noreferrer">ArtNewNZ</a>
                      {" · "}<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>{" · 已缩放"}
                    </figcaption>
                  )}
                </figure>
              )}
            </section>
            {(site.googlePlayUrl || site.appStoreUrl) && <section>
              <h2>下载应用</h2>
              <div className="store-links">
                {site.googlePlayUrl && <a href={site.googlePlayUrl} target="_blank" rel="noopener noreferrer"><Smartphone size={16} />Google Play<ArrowUpRight size={15} /></a>}
                {site.appStoreUrl && <a href={site.appStoreUrl} target="_blank" rel="noopener noreferrer"><Smartphone size={16} />App Store<ArrowUpRight size={15} /></a>}
              </div>
            </section>}
            <aside className="external-notice"><ExternalLink /><div><strong>即将访问外部网站</strong><p>本站只提供介绍和链接。外部网站的内容、隐私政策和服务条款由相应运营方负责。</p></div></aside>
          </article>
          <aside className="detail-sidebar" aria-label="资源信息">
            <section className="detail-side-card" aria-labelledby="detail-tags-heading">
              <h2 id="detail-tags-heading" className="detail-side-card-title">
                <Tags size={18} aria-hidden="true" />分类与标签
              </h2>
              <div className="detail-tags">
                {site.categories.map((category) => (
                  <span key={category.id} style={{ borderColor: category.color, color: category.color }}>{category.name}</span>
                ))}
                {site.tags.map((tag) => <span key={tag.id}>{tag.name}</span>)}
              </div>
            </section>
            <section className="detail-side-card status-card" aria-labelledby="detail-status-heading">
              <h2 id="detail-status-heading" className="detail-side-card-title">
                <ShieldCheck size={18} aria-hidden="true" />网站在线状态
              </h2>
              <div className="detail-health"><HealthIndicator site={site} /></div>
              <dl>
                <div>
                  <dt>可否直连</dt>
                  <dd className="detail-access-value">
                    <span className="detail-access-label">
                      <i className="mainland-access-dot" data-access={site.mainlandAccessStatus} aria-hidden="true" />
                      {mainlandAccessLabels[site.mainlandAccessStatus]}
                    </span>
                    {site.mainlandAccessCheckedAt
                      ? <StatusTime value={site.mainlandAccessCheckedAt} />
                      : <span className="detail-access-meta">管理员标记</span>}
                  </dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
        <SiteComments slug={site.slug} />
      </main>
    </div>
  );
}
