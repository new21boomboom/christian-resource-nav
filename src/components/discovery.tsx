import { BookOpen, ChevronRight, Lightbulb } from "lucide-react";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { mainlandAccessLabels, pendingAccessLabel } from "@/lib/site-status";
import type { SiteCardData } from "@/lib/types";
import { ResourceLogo } from "./resource-logo";

export type GuideLink = { path: string; title: string };
export type Discovery = {
  items: { slug: string; name: string; logoPath?: string | null; note: string; partial?: boolean; time?: string;
    access?: SiteCardData["mainlandAccessStatus"]; pending?: SiteCardData["mainlandPending"] }[];
  links: GuideLink[];
};
export type Guide = Discovery & GuideLink & { intro: string; tip: string };

function GuideLinks({ links }: { links: GuideLink[] }) {
  const locale = useLocale();
  if (!links.length) return null;
  return <nav style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "8px 20px", fontSize: 14, lineHeight: 1.7 }}>
    <strong>{guideLabel(locale)}</strong>
    {links.map(link => <a key={link.path} style={{ color: "#096b76", textDecoration: "underline", textUnderlineOffset: 4 }}
      href={localePath(link.path, locale)}>{link.title}</a>)}
  </nav>;
}

function guideLabel(locale: string) {
  return locale === "en" ? "Guides" : locale === "zh-Hant" ? "原創專題" : "原创专题";
}

export function Discover({ data }: { data: Discovery | Guide }) {
  const locale = useLocale();
  if ("intro" in data) return <GuideArticle guide={data} />;
  return <section className="site-comments discovery">
    <h2>{locale === "en" ? "Related resources" : locale === "zh-Hant" ? "相關推薦" : "相关推荐"}</h2>
    <div className="discovery-list">
      {data.items.map(item => <a key={item.slug} href={localePath("/sites/" + encodeURIComponent(item.slug), locale)}>
        <ResourceLogo className="discovery-logo" name={item.name} path={item.logoPath} />
        <div><strong>{item.name}</strong><span>{item.note}</span></div>
      </a>)}
    </div>
    <GuideLinks links={data.links} />
  </section>;
}

function GuideArticle({ guide }: { guide: Guide }) {
  const locale = useLocale();
  const t = usePublicText();
  const en = locale === "en";
  const traditional = locale === "zh-Hant";
  const count = guide.items.length;
  const groups = guide.items[0]?.partial === undefined ? [undefined] : [false, true];
  return <article className="site-comments guide">
    <header>
      <div className="guide-meta">
        <BookOpen size={18} aria-hidden="true" />{guideLabel(locale)}
        <span>{count} {en ? count === 1 ? "resource" : "resources" : traditional ? "個資源" : "个资源"}</span>
      </div>
      <h1>{guide.title}</h1>
      <p>{guide.intro}</p>
    </header>
    {groups.map(partial => {
      const items = guide.items.filter(item => item.partial === partial);
      if (!items.length) return null;
      return <div className="guide-group" key={String(partial)}>
        {partial !== undefined && <h2 data-partial={partial}>
          {t(partial ? "部分直连" : "可直连")} <span>{items.length}</span>
        </h2>}
        {items.map(item => {
          const [purpose, note] = item.note.split(en ? " · " : "｜", 2);
          return <a className="guide-entry" key={item.slug} href={localePath("/sites/" + encodeURIComponent(item.slug), locale)}>
            <ResourceLogo className="discovery-logo" name={item.name} path={item.logoPath} />
            <div className="guide-entry-title">
              <strong>{item.name}</strong>
              {item.time && <time dateTime={item.time.replace(" ", "T") + "+08:00"}>{item.time}</time>}
              {item.access ? <span data-access={item.pending ? "UNTESTED" : item.access}>
                {t(pendingAccessLabel(item.pending) ?? mainlandAccessLabels[item.access])}
              </span> : note && <span>{purpose}</span>}
            </div>
            <p>{note || item.note}</p>
            <ChevronRight size={17} aria-hidden="true" />
          </a>;
        })}
      </div>;
    })}
    {!count && <p>{en ? "No matching resources right now." : traditional ? "暫無符合條件的資源" : "暂无符合条件的资源"}</p>}
    <aside><Lightbulb size={20} aria-hidden="true" /><p>{guide.tip}</p></aside>
    <nav>
      <h2>{en ? "More guides" : traditional ? "延伸閱讀" : "延伸阅读"}</h2>
      {guide.links.map(link => <a key={link.path} href={localePath(link.path, locale)}>
        {link.title}<ChevronRight size={16} aria-hidden="true" />
      </a>)}
    </nav>
  </article>;
}
