import type { Locale } from "./i18n/locales";
import { localePath, locales } from "./i18n/locales";

const pages: Readonly<Record<number, { slug: string; titles: readonly [string, string, string] } | undefined>> = {
  1: { slug: "bible-study", titles: ["在线圣经与查经工具", "線上聖經與查經工具", "Online Bibles and Bible Study Tools"] },
  2: { slug: "online-learning", titles: ["基督教在线学习资源", "基督教線上學習資源", "Christian Online Learning Resources"] },
  3: { slug: "churches-and-organizations", titles: ["教会与基督教机构", "教會與基督教機構", "Churches and Christian Organizations"] },
  4: { slug: "seminaries", titles: ["神学院与神学教育", "神學院與神學教育", "Seminaries and Theological Education"] },
  5: { slug: "apps-and-software", titles: ["圣经 App 与基督教软件", "聖經 App 與基督教軟體", "Bible Apps and Christian Software"] },
  6: { slug: "media-and-community", titles: ["基督教媒体与社区", "基督教媒體與社群", "Christian Media and Communities"] },
  7: { slug: "worship-music", titles: ["赞美诗歌与敬拜资源", "讚美詩歌與敬拜資源", "Worship Music and Hymn Resources"] },
};

export function categoryPagePath(id: number, locale?: Locale) {
  const page = pages[id];
  if (!page) return null;
  const path = `/categories/${page.slug}`;
  return locale ? localePath(path, locale) : path;
}

export function categoryPageTitle(id: number, locale: Locale) {
  return pages[id]?.titles[locales.indexOf(locale)];
}
