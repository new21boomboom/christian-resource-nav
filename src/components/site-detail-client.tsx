"use client";

/* eslint-disable @next/next/no-img-element */

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { catalogReturn, defaultLocale, localePath } from "@/lib/i18n/locales";
import { resourceName, secondaryName } from "@/lib/i18n/resource-name";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUpRight, QrCode, ShieldCheck, Smartphone, Tags } from "lucide-react";
import Link from "next/link";
import { renderSVG } from "uqr";
import { useRouter } from "next/navigation";
import { CategoryIcon } from "@/components/category-icon";
import { ResourceLogo } from "@/components/resource-logo";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { SiteComments } from "@/components/site-comments";
import { HealthIndicator, StatusTime } from "@/components/health-indicator";
import { detailCatalogPath, markCatalogDetail, subscribeToCatalogHistory } from "@/lib/catalog-history";
import { subscribeToHealthChanges } from "@/lib/health-refresh";
import { publicOrigin } from "@/lib/public-origin";
import type { Category, SiteDetail, SiteSettings } from "@/lib/types";

const noReturnPath = () => null;
const detailAccessLabels = {
  ACCESSIBLE: "可直连",
  PARTIAL: "部分直连",
  INACCESSIBLE: "不可直连",
  UNTESTED: "未测试",
};

function DetailShareCard({ slug }: { slug: string }) {
  const locale = useLocale();
  const t = usePublicText();
  const url = publicOrigin + localePath(`/sites/${encodeURIComponent(slug)}`, locale);
  const code = renderSVG(url, { border: 4, ecc: "M", blackColor: "url(#brand-qr)" }).replace("<rect", [
    '<defs><linearGradient id="brand-qr" x2="100%" y2="100%">',
    '<stop stop-color="#007569"/><stop offset=".43" stop-color="#185CA8"/>',
    '<stop offset=".8" stop-color="#5637A5"/><stop offset="1" stop-color="#763399"/>',
    '</linearGradient></defs><rect',
  ].join(""));
  return (
    <section className="detail-side-card detail-share-card" aria-labelledby="detail-share-heading">
      <h2 id="detail-share-heading" className="detail-side-card-title">
        <QrCode size={18} aria-hidden="true" />{t("本页二维码")}
      </h2>
      <img src={`data:image/svg+xml,${encodeURIComponent(code)}`} width={144} height={144} alt={t("扫码打开并分享本页")} />
      <p>{t("扫码打开并分享本页")}</p>
    </section>
  );
}

export function SiteDetailClient({ initialSite, categories, returnTo: fallback, settings, refreshInClient = true, categoryHref }: {
  initialSite: SiteDetail;
  categories: Category[];
  returnTo: string;
  settings: SiteSettings;
  refreshInClient?: boolean;
  categoryHref?: (id: number) => string | null;
}) {
  const locale = useLocale();
  const t = usePublicText();
  const remembered = useSyncExternalStore(subscribeToCatalogHistory, detailCatalogPath, noReturnPath);
  const returnTo = remembered ? catalogReturn(remembered, locale) : fallback;
  const router = useRouter();
  const [updatedSite, setUpdatedSite] = useState<SiteDetail>();
  const site = updatedSite ?? initialSite;
  const { slug } = initialSite;
  const name = resourceName(site);
  const primaryCategoryHref = categoryHref?.(site.category.id);
  const categoryLabel = <><CategoryIcon name={site.category.icon} size={17} />{t(site.category.name)}</>;
  const original = secondaryName(site);

  useLayoutEffect(markCatalogDetail, [slug]);

  useEffect(() => {
    if (!refreshInClient) return;
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch(`/api/v1/sites/${encodeURIComponent(slug)}${locale === defaultLocale ? "" : `?lang=${locale}`}`, { cache: "no-store", signal: controller.signal });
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
  }, [slug, refreshInClient, locale]);

  // The iPraise website automatically opens the App Store on Apple mobile devices.
  const websiteOpensInNewTab = site.slug !== "zanmei-ipraise";
  const categoryFrom = Number(new URL(returnTo, "http://local.invalid").searchParams.get("category"));
  const selectedCategory = site.categories.some(({ id }) => id === categoryFrom) ? categoryFrom : site.category.id;

  return (
    <div className="detail-page" style={{ "--brand": settings.primaryColor } as React.CSSProperties}>
      <PublicHeader
        name={settings.siteName}
        initialSearchValue=""
        onSearchSubmit={(value) => router.push(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
        categories={categories}
        selectedCategory={selectedCategory}
        categoryHref={categoryHref}
        onCategory={(categoryId) => router.push(localePath(categoryId ? `/?category=${categoryId}` : "/", locale))}
      />
      <main>
        <div className="detail-back-row">
          <Link href={returnTo} prefetch={false} className="back-link" onClick={(event) => {
            event.preventDefault();
            if (window.history.length > 1) window.history.back();
            else router.push(returnTo);
          }}><ArrowLeft size={17} aria-hidden="true" />{t("返回")}</Link>
        </div>
        <section className="detail-hero" style={{ "--category-color": site.category.color } as React.CSSProperties}>
          <ResourceLogo className="detail-logo" name={name} path={site.logoPath} eager />
          <div className="detail-heading">
            {primaryCategoryHref
              ? <Link className="detail-category" href={primaryCategoryHref}>{categoryLabel}</Link>
              : <span className="detail-category">{categoryLabel}</span>}
            <h1>{name}</h1>
            {original && <h2>{original}</h2>}
            <p>{site.shortDescription}</p>
          </div>
          <a
            className="visit-button"
            data-grace-out="official"
            href={site.url}
            target={websiteOpensInNewTab ? "_blank" : undefined}
            rel="noopener noreferrer"
          >
            {t("前往官方网站")}<ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </section>
        <div className="detail-grid">
          <article className="detail-content">
            <section>
              <h2>{t("资源介绍")}</h2>
              <p>{site.description.split(/\[([^\]\r\n]+)\]\((https?:\/\/[^\s)]+)\)/g).map((part, index, parts) => {
                if (index % 3 === 0) return part;
                if (index % 3 === 2) return null;
                return <a key={index} className="resource-description-link" data-grace-out="description" href={parts[index + 1]} target="_blank" rel="noopener noreferrer">{part}</a>;
              })}</p>
              {(site.imagePaths?.length ? site.imagePaths : site.imagePath ? [site.imagePath] : []).map((imagePath, index) => (
                <figure className="resource-figure" key={`${imagePath}-${index}`}>
                  <img src={imagePath} alt={`${name} · ${t("资源配图")} ${index + 1}`} loading="lazy" decoding="async" />
                  {imagePath === "/site-images/otago-theology.webp" && (
                    <figcaption>
                      {t("图片")}：<a href="https://commons.wikimedia.org/wiki/File:Clocktower%2C_University_of_Otago%2C_Dunedin_2024.jpg" target="_blank" rel="noopener noreferrer">ArtNewNZ</a>
                      {" · "}<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>{" · "}{t("已缩放")}
                    </figcaption>
                  )}
                </figure>
              ))}
            </section>
            {(site.googlePlayUrl || site.appStoreUrl) && <section>
              <h2>{t("下载应用")}</h2>
              <div className="store-links">
                {site.googlePlayUrl && <a data-grace-out="google-play" href={site.googlePlayUrl} target="_blank" rel="noopener noreferrer"><Smartphone size={16} />Google Play<ArrowUpRight size={15} /></a>}
                {site.appStoreUrl && <a data-grace-out="app-store" href={site.appStoreUrl} target="_blank" rel="noopener noreferrer"><Smartphone size={16} />App Store<ArrowUpRight size={15} /></a>}
              </div>
            </section>}
          </article>
          <aside className="detail-sidebar" aria-label={t("资源信息")}>
            <section className="detail-side-card" aria-labelledby="detail-tags-heading">
              <h2 id="detail-tags-heading" className="detail-side-card-title">
                <Tags size={18} aria-hidden="true" />{t("分类与标签")}</h2>
              <div className="detail-tags">
                {site.categories.map((category) => {
                  const href = categoryHref?.(category.id);
                  const style = { borderColor: category.color, color: category.color };
                  return href ? <Link key={category.id} href={href} style={style}>{t(category.name)}</Link>
                    : <span key={category.id} style={style}>{t(category.name)}</span>;
                })}
                {site.tags.map((tag) => <span key={tag.id}>{t(tag.name)}</span>)}
              </div>
            </section>
            <section className="detail-side-card status-card" aria-labelledby="detail-status-heading">
              <h2 id="detail-status-heading" className="detail-side-card-title">
                <ShieldCheck size={18} aria-hidden="true" />{t("网站在线状态")}</h2>
              <div className="detail-health"><HealthIndicator site={site} /></div>
              <dl>
                <div>
                  <dt className="detail-side-card-title">
                    <svg width={18} height={18} viewBox="8 5 50 50" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" aria-hidden="true">
                      <path d="M16 34c-2-2-3-5-3-8 0-8 5-12 14-12s14 4 14 12c0 3-1 6-4 8M50 26c2 2 3 5 3 8 0 8-5 12-14 12s-14-4-14-12c0-3 1-6 4-8" />
                    </svg>{t("大陆可否直连")}
                  </dt>
                  <dd className="detail-access-value">
                    <span className="detail-access-label">
                      <i className="mainland-access-dot" data-access={site.mainlandAccessStatus} aria-hidden="true" />
                      {t(detailAccessLabels[site.mainlandAccessStatus])}
                    </span>
                    {site.mainlandAccessCheckedAt && <StatusTime value={site.mainlandAccessCheckedAt} />}
                  </dd>
                </div>
              </dl>
            </section>
            <DetailShareCard slug={slug} />
          </aside>
        </div>
        <SiteComments slug={site.slug} />
      </main>
      <PublicFooter siteName={settings.siteName} />
    </div>
  );
}
