import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { resourceName, secondaryName } from "@/lib/i18n/resource-name";
import { HealthIndicator } from "@/components/health-indicator";
import { ResourceLogo } from "@/components/resource-logo";
import { categoryAccent } from "@/lib/category-colors";
import { mainlandAccessLabels, pendingAccessLabel } from "@/lib/site-status";
import type { SiteCardData } from "@/lib/types";


export function SiteCard({ site, eagerLogo = false, onOpen }: { site: SiteCardData; eagerLogo?: boolean; onOpen?: (href: string) => void }) {
  const locale = useLocale();
  const t = usePublicText();
  const name = resourceName(site);
  const original = secondaryName(site);
  const href = localePath(`/sites/${site.slug}`, locale);
  return (
    <Link href={href} prefetch={false} onNavigate={() => onOpen?.(href)} className="site-card">
      {site.featured && <span className="featured-ribbon"><Sparkles size={13} />{t("推荐")}</span>}
      <div className="site-card-head">
        <ResourceLogo className="site-logo" name={name} path={site.logoPath} eager={eagerLogo} />
        <div className="site-title-wrap">
          <h3>{name}</h3>
          {original && <p>{original}</p>}
        </div>
        <ArrowUpRight className="card-arrow" size={20} />
      </div>
      <p className="site-summary">{site.shortDescription}</p>
      <div className="tag-row" data-tags={site.tags.map(tag => tag.id).join(",")}>
        {site.categories.map((category) => <span key={category.id} className="mini-tag category-tag" style={{ "--category-tag-color": categoryAccent(category) } as React.CSSProperties}>{t(category.name)}</span>)}
        {site.tags.slice(0, 4).map((tag) => <span className="mini-tag" key={tag.id}>{t(tag.name)}</span>)}
      </div>
      <footer className="site-card-footer">
        <HealthIndicator site={site} showTime={false} />
        <span className="mainland-access-label">
          {site.mainlandAccessStatus !== "UNTESTED" && (
            <i className="mainland-access-dot" data-access={site.mainlandAccessStatus} aria-hidden="true" />
          )}
          {t(pendingAccessLabel(site.mainlandPending) ?? mainlandAccessLabels[site.mainlandAccessStatus])}
        </span>
      </footer>
    </Link>
  );
}
