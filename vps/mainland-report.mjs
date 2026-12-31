import { accessReport, guideIndex } from "../src/lib/guide-pages";
import { locales } from "../src/lib/i18n/locales";
import { resourceName } from "../src/lib/i18n/resource-name";
import { categoryPagePath, categoryPageTitle } from "../src/lib/category-pages";

export const reportIntro = ["哪些网站从中国大陆打开比较快？先看各分类的直连情况，再比较最近一周的三网响应时间。",
  "哪些網站從中國大陸開啟比較快？先看各分類的直連情況，再比較最近一週的三網回應時間。",
  "Compare access to Christian resources from mainland China and recent HTTP response times across three networks."];

const day = 86400000;
const carriers = ["telecom", "unicom", "mobile"];
const ok = code => code >= 200 && code < 300;
const passed = row => carriers.every(key => ok(row[key]));
const time = row => carriers.map(key => row[key + "_ms"]);
const timed = row => passed(row) && time(row).every(ms => Number.isSafeInteger(ms) && ms >= 0);
const average = row => time(row).reduce((a,b) => a + b, 0) / 3;
const stamp = ms => new Date(ms + 8 * 3600000).toISOString().slice(0,16).replace("T", " ");

export function readHistory(db, now) {
  const cutoff = now - 30 * day;
  db.prepare("DELETE FROM mainland_history WHERE checked_at < ?").run(cutoff);
  const history = new Map();
  for (const row of db.prepare("SELECT * FROM mainland_history WHERE checked_at BETWEEN ? AND ? ORDER BY checked_at DESC").iterate(cutoff, now)) {
    if (!history.has(row.site_id)) history.set(row.site_id, []);
    history.get(row.site_id).push(row);
  }
  return history;
}

export function mainlandReport(sites, categories, history, locale, now) {
  const i = locales.indexOf(locale);
  const visible = [...sites.values()];
  const rows = visible.flatMap(site => history.get(site.id) ?? []);
  const ranked = [];
  for (const site of visible) {
    const samples = history.get(site.id);
    if (!samples || site.mainlandAccessStatus !== "ACCESSIBLE") continue;
    const latest = samples[0];
    if (latest.checked_at < now - 2 * day || !timed(latest)) continue;
    const times = samples.filter(row => row.checked_at >= now - 7 * day && timed(row)).map(average).sort((a,b) => a-b);
    const mid = Math.floor(times.length / 2);
    const median = Math.round((times[mid] + times[times.length - 1 - mid]) / 2);
    ranked.push({ site, median, size: times.length, success: samples.filter(passed).length,
      rounds: samples.length, latest: Math.round(average(latest)), at: stamp(latest.checked_at) });
  }
  ranked.sort((a,b) => a.median - b.median || b.size - a.size || a.site.id - b.site.id);
  function counts(list) {
    const count = status => list.filter(s => s.mainlandAccessStatus === status).length;
    return { total: list.length, direct: count("ACCESSIBLE"), partial: count("PARTIAL"),
      blocked: count("INACCESSIBLE"), unknown: count("UNTESTED") };
  }
  const groups = categories.filter(c => categoryPagePath(c.id)).map(c => {
    const member = site => site.categories.some(category => category.id === c.id);
    return { title: categoryPageTitle(c.id, locale), path: categoryPagePath(c.id), ...counts(visible.filter(member)),
      fastest: ranked.filter(r => member(r.site)).slice(0,5).map(({site, ...stats}) =>
        ({ slug: site.slug, name: resourceName(site), ...stats })) };
  });
  return { path: accessReport.path, title: accessReport.title[i], items: [],
    links: [{ path: guideIndex.path, title: guideIndex.title[i] }],
    intro: reportIntro[i],
    report: { updated: stamp(now), totals: counts(visible), groups, rounds: rows.length,
      since: rows.length ? stamp(rows.reduce((t,r) => Math.min(t, r.checked_at), now)) : null,
      measured: visible.filter(s => history.has(s.id)).length,
      successes: carriers.map(key => rows.filter(r => ok(r[key])).length) } };
}
