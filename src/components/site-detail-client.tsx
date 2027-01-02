"use client";

/* eslint-disable @next/next/no-img-element */

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { catalogReturn, defaultLocale, localePath } from "@/lib/i18n/locales";
import { resourceName, secondaryName } from "@/lib/i18n/resource-name";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, QrCode, ShieldCheck, Smartphone, Tags } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CategoryIcon } from "@/components/category-icon";
import { ResourceLogo } from "@/components/resource-logo";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { catalogStyle, categoryAccent } from "@/lib/category-colors";
import { ShareQrImage } from "@/components/share-qr-image";
import { Discover, type Discovery } from "./discovery";
import { SiteComments } from "@/components/site-comments";
import { pendingAccessLabel } from "@/lib/site-status";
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

function AccessHistory({ history }: { history: NonNullable<SiteDetail["mainlandHistory"]> }) {
  const t = usePublicText();
  const [selected, select] = useState<number>();
  const lastDay = Math.max(...Object.keys(history.days).map(Number));
  if (!Number.isFinite(lastDay)) return null;
  const labels = { ...detailAccessLabels, UNTESTED: "无记录" };
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = lastDay - 29 + i;
    const date = new Date(day * 86400000).toISOString().slice(0, 10);
    const status = history.days[day] ?? "UNTESTED";
    const ms = history.averageMs?.[day];
    const timing = ms == null ? "" : ` · ${ms} ms`;
    return { date, status, label: date + " · " + t(labels[status]) + timing };
  });
  return <section className="detail-side-card access-history" aria-labelledby="access-history-heading">
    <h2 className="detail-side-card-title" id="access-history-heading">
      <CalendarDays size={18} aria-hidden="true" />{t("大陆直连记录")}<small>{t("近 30 天")}</small>
    </h2>
    <div className="history-days" onMouseLeave={() => select(undefined)} onBlur={() => select(undefined)}>
      {days.map(({ date, status, label }, i) => <button key={date} type="button" data-status={status}
        aria-label={label} aria-pressed={selected === i} onFocus={() => select(i)}
        onMouseEnter={() => select(i)} onClick={() => select(i)} />)}
    </div>
    <output>{selected === undefined
      ? <>{days[0].date.slice(5)}<span>{lastDay === history.today && t("今天") + " · "}{days[29].date.slice(5)}</span></>
      : days[selected].label}</output>
    <div className="history-key">
      {Object.entries(labels).map(([status, label]) => <span key={status} data-status={status}>{t(label)}</span>)}
    </div>
  </section>;
}

function DetailShareCard({ slug }: { slug: string }) {
  const locale = useLocale();
  const t = usePublicText();
  const url = publicOrigin + localePath(`/sites/${encodeURIComponent(slug)}`, locale);
  return (
    <section className="detail-side-card detail-share-card" aria-labelledby="detail-share-heading">
      <h2 id="detail-share-heading" className="detail-side-card-title">
        <QrCode size={18} aria-hidden="true" />{t("本页二维码")}
      </h2>
      <ShareQrImage url={url} alt={t("扫码分享本页")} />
      <p>{t("扫码分享本页")}</p>
    </section>
  );
}

export function DetailBackRow({ returnTo }: { returnTo: string }) {
  const t = usePublicText();
  return <div className="detail-back-row">
    <Link href={returnTo} prefetch={false} className="back-link" onNavigate={(event) => {
      if (window.history.length <= 1) return;
      event.preventDefault();
      window.history.back();
    }}><ArrowLeft size={14} aria-hidden="true" />{t("返回")}</Link>
  </div>;
}

export function SiteDetailClient({ related, initialSite, categories, returnTo: fallback, settings, refreshInClient = true, categoryHref }: {
  related?: Discovery;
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
  const selectedCategory = site.categories.find(({ id }) => id === categoryFrom) ?? site.category;
  const selectedHref = categoryHref?.(selectedCategory.id);
  const categoryLabel = <><CategoryIcon name={selectedCategory.icon} size={17} />{t(selectedCategory.name)}</>;

  return (
    <div className="detail-page" style={catalogStyle(settings.primaryColor, categories)}>
      <PublicHeader
        name={settings.siteName}
        initialSearchValue=""
        onSearchSubmit={(value) => router.push(localePath(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : "/", locale))}
        categories={categories}
        selectedCategory={selectedCategory.id}
        categoryHref={categoryHref}
        onCategory={(categoryId) => router.push(localePath(categoryId ? `/?category=${categoryId}` : "/", locale))}
      />
      <main>
        <DetailBackRow returnTo={returnTo} />
        <section className="detail-hero" style={{ "--category-color": categoryAccent(selectedCategory) } as React.CSSProperties}>
          <ResourceLogo className="detail-logo" name={name} path={site.logoPath} eager />
          <div className="detail-heading">
            {selectedHref
              ? <Link className="detail-category" href={selectedHref}>{categoryLabel}</Link>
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
                  const color = categoryAccent(category);
                  const style = { borderColor: color, color };
                  return href ? <Link key={category.id} href={href} style={style}>{t(category.name)}</Link>
                    : <span key={category.id} style={style}>{t(category.name)}</span>;
                })}
                {site.tags.map((tag) => <span key={tag.id}>{t(tag.name)}</span>)}
              </div>
            </section>
            <DetailShareCard slug={slug} />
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
                      <i className="mainland-access-dot" data-access={site.mainlandPending ?? site.mainlandAccessStatus} aria-hidden="true" />
                      {t(pendingAccessLabel(site.mainlandPending) ?? detailAccessLabels[site.mainlandAccessStatus])}
                    </span>
                    {site.mainlandAccessCheckedAt && <StatusTime value={site.mainlandAccessCheckedAt} />}
                  </dd>
                </div>
              </dl>
            </section>
            {site.mainlandHistory && <AccessHistory history={site.mainlandHistory} />}
          </aside>
        </div>
        {related && related.items.length > 0 && <Discover data={related} />}
        <SiteComments slug={site.slug} />
      </main>
      <PublicFooter siteName={settings.siteName} />
    </div>
  );
}
