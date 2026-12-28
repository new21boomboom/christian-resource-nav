import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { ResourceLogo } from "./resource-logo";

export type GuideLink = { path: string; title: string };
export type Discovery = {
  items: { slug: string; name: string; logoPath?: string | null; note: string; partial?: boolean; time?: string }[];
  links: GuideLink[];
};
export type Guide = Discovery & GuideLink & { intro: string; tip: string };

export function GuideLinks({ links }: { links: GuideLink[] }) {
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
  const t = usePublicText();
  const guide = "intro" in data ? data : null;
  return <section className={"site-comments discovery" + (guide ? " guide" : "")}>
    {guide ? <><small>{guideLabel(locale)}</small><h1>{guide.title}</h1><p>{guide.intro}</p></>
      : <h2>{locale === "en" ? "Related resources" : locale === "zh-Hant" ? "相關推薦" : "相关推荐"}</h2>}
    <div className="discovery-list">
      {data.items.map(item => <a key={item.slug} href={localePath("/sites/" + encodeURIComponent(item.slug), locale)}>
        <ResourceLogo className="discovery-logo" name={item.name} path={item.logoPath} />
        <div><strong>{item.name}</strong>
          {item.partial !== undefined && <small data-partial={item.partial}>{t(item.partial ? "部分直连" : "可直连")} {item.time}</small>}
          <span>{item.note}</span>
        </div>
      </a>)}
      {!data.items.length && <span>{locale === "en" ? "No matching resources right now." : locale === "zh-Hant" ? "暫無符合條件的資源" : "暂无符合条件的资源"}</span>}
    </div>
    {guide && <p>{guide.tip}</p>}
    <GuideLinks links={data.links} />
  </section>;
}
