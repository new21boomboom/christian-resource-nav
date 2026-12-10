/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { resourceName, secondaryName } from "@/lib/i18n/resource-name";
import { HealthIndicator } from "@/components/health-indicator";
import { mainlandAccessLabels } from "@/lib/site-status";
import type { SiteCardData } from "@/lib/types";


export function SiteCard({ site, returnTo, showStatus = true, eagerLogo = false, onOpen }: { site: SiteCardData; returnTo?: string; showStatus?: boolean; eagerLogo?: boolean; onOpen?: (href: string) => void }) {
  const locale = useLocale();
  const t = usePublicText();
  const name = resourceName(site);
  const original = secondaryName(site);
  const categoryColor = site.categories[0]?.color ?? "#087185";
  const path = localePath(`/sites/${site.slug}`, locale);
  const href = returnTo ? `${path}?from=${encodeURIComponent(returnTo)}` : path;
  return (
    <Link href={href} prefetch={false} onNavigate={() => onOpen?.(href)} className="site-card">
      {site.featured && <span className="featured-ribbon"><Sparkles size={13} />{t("推荐")}</span>}
      <div className="site-card-head">
        <div className="site-logo" style={{ background: `${categoryColor}1d`, color: categoryColor }}>
          {site.logoPath ? <img src={site.logoPath} alt="" loading={eagerLogo ? "eager" : "lazy"} decoding="async" /> : <span>{name.slice(0, 1)}</span>}
        </div>
        <div className="site-title-wrap">
          <h3>{name}</h3>
          {original && <p>{original}</p>}
        </div>
        <ArrowUpRight className="card-arrow" size={20} />
      </div>
      <p className="site-summary">{site.shortDescription}</p>
      <div className="tag-row">
        {site.categories.map((category) => <span key={category.id} className="mini-tag category-tag" style={{ color: category.color }}>{t(category.name)}</span>)}
        {site.tags.slice(0, 4).map((tag) => <span className="mini-tag" key={tag.id}>{t(tag.name)}</span>)}
      </div>
      {showStatus && <footer className="site-card-footer">
        <HealthIndicator site={site} compact />
        <span className="mainland-access-label">
          {site.mainlandAccessStatus !== "UNTESTED" && (
            <i className="mainland-access-dot" data-access={site.mainlandAccessStatus} aria-hidden="true" />
          )}
          {t(mainlandAccessLabels[site.mainlandAccessStatus])}
        </span>
      </footer>}
    </Link>
  );
}
