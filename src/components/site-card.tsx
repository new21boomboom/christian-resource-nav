/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { HealthIndicator } from "@/components/health-indicator";
import { mainlandAccessLabels } from "@/lib/site-status";
import type { SiteCardData } from "@/lib/types";


export function SiteCard({ site, returnTo = "/", eagerLogo = false, onOpen }: { site: SiteCardData; returnTo?: string; eagerLogo?: boolean; onOpen?: (href: string) => void }) {
  const categoryColor = site.categories[0]?.color ?? "#087185";
  const href = `/sites/${site.slug}?from=${encodeURIComponent(returnTo)}`;
  return (
    <Link href={href} prefetch={false} onNavigate={() => onOpen?.(href)} className="site-card">
      {site.featured && <span className="featured-ribbon"><Sparkles size={13} />推荐</span>}
      <div className="site-card-head">
        <div className="site-logo" style={{ background: `${categoryColor}1d`, color: categoryColor }}>
          {site.logoPath ? <img src={site.logoPath} alt="" loading={eagerLogo ? "eager" : "lazy"} decoding="async" /> : <span>{site.nameZh.slice(0, 1)}</span>}
        </div>
        <div className="site-title-wrap">
          <h3>{site.nameZh}</h3>
          {site.nameOriginal && <p>{site.nameOriginal}</p>}
        </div>
        <ArrowUpRight className="card-arrow" size={20} />
      </div>
      <p className="site-summary">{site.shortDescription}</p>
      <div className="tag-row">
        {site.categories.map((category) => <span key={category.id} className="mini-tag category-tag" style={{ color: category.color }}>{category.name}</span>)}
        {site.tags.slice(0, 4).map((tag) => <span className="mini-tag" key={tag.id}>{tag.name}</span>)}
      </div>
      <footer className="site-card-footer">
        <HealthIndicator site={site} compact />
        <span className="mainland-access-label">
          {site.mainlandAccessStatus !== "UNTESTED" && (
            <i className="mainland-access-dot" data-access={site.mainlandAccessStatus} aria-hidden="true" />
          )}
          {mainlandAccessLabels[site.mainlandAccessStatus]}
        </span>
      </footer>
    </Link>
  );
}
