import { day, dayOf, hour, hourOf, offset } from "./analytics.mjs";

const minute = 60_000;
const dateString = index => new Date(index * day).toISOString().slice(0, 10);
const dateIndex = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return NaN;
  const index = Date.parse(value + "T00:00:00Z") / day;
  return Number.isInteger(index) && dateString(index) === value ? index : NaN;
};
const scoped = (data, scope) => data[scope] ?? {};
const total = (data, key) => data.all?.[""]?.[key] ?? 0;
const ratio = (a, b) => b ? a / b : null;
const cn = new Intl.DisplayNames(["zh-CN"], { type: "region" });
const provinces = {
  AH:"安徽", BJ:"北京", CQ:"重庆", FJ:"福建", GD:"广东", GS:"甘肃", GX:"广西", GZ:"贵州",
  HA:"河南", HB:"湖北", HE:"河北", HI:"海南", HK:"香港", HL:"黑龙江", HN:"湖南", JL:"吉林",
  JS:"江苏", JX:"江西", LN:"辽宁", MO:"澳门", NM:"内蒙古", NX:"宁夏", QH:"青海", SC:"四川",
  SD:"山东", SH:"上海", SN:"陕西", SX:"山西", TJ:"天津", TW:"台湾", XJ:"新疆", XZ:"西藏",
  YN:"云南", ZJ:"浙江", "11":"北京", "12":"天津", "13":"河北", "14":"山西", "15":"内蒙古",
  "21":"辽宁", "22":"吉林", "23":"黑龙江", "31":"上海", "32":"江苏", "33":"浙江", "34":"安徽",
  "35":"福建", "36":"江西", "37":"山东", "41":"河南", "42":"湖北", "43":"湖南", "44":"广东",
  "45":"广西", "46":"海南", "50":"重庆", "51":"四川", "52":"贵州", "53":"云南", "54":"西藏",
  "61":"陕西", "62":"甘肃", "63":"青海", "64":"宁夏", "65":"新疆",
};
const countryName = code => ({ CN: "中国大陆", HK: "中国香港", MO: "中国澳门", TW: "中国台湾" })[code] ??
  (/^[A-Z]{2}$/.test(code) ? cn.of(code) : "未知地区");
const provinceName = code => provinces[code] ?? provinces[code.replace(/^CN-/, "")] ?? "未知省份";

export function reportRange(params, now) {
  const preset = params.get("range") ?? "7";
  const today = dayOf(now);
  const sizes = { today: 1, yesterday: 1, "7": 7, "30": 30, "90": 90 };
  const end = preset === "custom" ? dateIndex(params.get("end")) : today - (preset === "yesterday" ? 1 : 0);
  const start = preset === "custom" ? dateIndex(params.get("start")) : end - sizes[preset] + 1;
  if (!Number.isInteger(start) || !Number.isInteger(end) || end > today || start > end || end - start >= 90) return null;
  return { start, end, today, dates: [dateString(start), dateString(end)], length: end - start + 1 };
}

export function analyticsReport(store, params, ip, resourceOnly = false) {
  const now = store.clock();
  const range = reportRange(params, now);
  if (!range) return null;
  const { db, started } = store;
  const { start, end, dates, length, today } = range;
  const available = Math.max(0, end - Math.max(start, dayOf(started)) + 1);
  const historical = start - length >= dayOf(started);
  function select(unit, lo, hi, scope) {
    const output = Object.create(null);
    for (const item of db.prepare("SELECT scope,label,metric,sum(value) AS n FROM metrics WHERE unit=? AND bucket BETWEEN ? AND ? " +
      (scope ? "AND scope=? " : "") + "GROUP BY scope,label,metric").iterate(unit, lo, hi, ...(scope ? [scope] : []))) {
      const group = output[item.scope] ??= Object.create(null);
      const entry = group[item.label] ??= Object.create(null);
      entry[item.metric] = item.n;
    }
    return output;
  }
  const current = select("d", start, end, resourceOnly ? "resource" : undefined);
  const previous = historical ? select("d", start - length, start - 1, resourceOnly ? "resource" : undefined) : null;
  if (resourceOnly) {
    const old = scoped(previous ?? {}, "resource");
    const order = params.get("sort") ?? "pv";
    const rows = Object.entries(scoped(current, "resource")).map(([id, item]) => {
      const base = old[id]?.pv ?? 0;
      return { id: Number(id), pv: item.pv ?? 0, official: item.official ?? 0, rate: ratio(item.clicked ?? 0, item.pv),
        description: item.description ?? 0, appStore: item["app-store"] ?? 0, googlePlay: item["google-play"] ?? 0,
        growth: (item.pv ?? 0) - base, change: previous && base ? ((item.pv ?? 0) - base) / base : null };
    }).filter(item => order !== "rate" || item.pv >= 20);
    const rank = ["official", "rate", "growth"].includes(order) && (order !== "growth" || previous) ? order : "pv";
    rows.sort((a, b) => (b[rank] ?? 0) - (a[rank] ?? 0) || b.pv - a.pv || a.id - b.id);
    const size = 10;
    const page = Math.max(1, Math.min(Math.ceil(rows.length / size) || 1, Number(params.get("page")) || 1));
    const names = db.prepare("SELECT name FROM resources WHERE id=?");
    const decorate = row => {
      const site = store.liveId.get(row.id);
      return { ...row, name: site?.name_zh ?? names.get(row.id)?.name ?? "资源 " + row.id, logo: site?.logo_path ?? null,
        slug: site?.published && !site.deleted_at ? site.slug : null };
    };
    return { rows: rows.slice((Math.trunc(page) - 1) * size, Math.trunc(page) * size).map(decorate),
      top: rows.slice(0, 10).map(decorate), page: Math.trunc(page), total: rows.length, comparable: Boolean(previous) };
  }
  const active = db.prepare("SELECT count(DISTINCT visitor) AS n FROM active WHERE bucket BETWEEN ? AND ?");
  const lastMinute = Math.floor(now / minute);
  const todayComparison = start === today && end === today && historical;
  const previousCore = todayComparison ? select("m", Math.floor((start * day - offset - day) / minute),
    lastMinute - 24 * 60, "all") : previous;
  const core = (data, days) => ({
    uv: days ? total(data, "uv") / days : null,
    pv: total(data, "pv"), perVisitor: ratio(total(data, "pv"), total(data, "uv")),
    official: total(data, "official"), search: total(data, "search"),
    emptyRate: ratio(total(data, "empty"), total(data, "search")),
    clickRate: ratio(total(data, "clicked"), total(data, "detail")),
  });
  const hourly = length === 1 && start >= today - 89;
  const unit = hourly ? "h" : "d";
  const first = hourly ? hourOf(start * day - offset) : start;
  const amount = hourly ? 24 : length;
  const points = [...db.prepare("SELECT bucket,metric,value FROM metrics WHERE unit=? AND bucket BETWEEN ? AND ? AND scope='all' AND label=''")
    .iterate(unit, first, first + amount - 1)];
  const trend = Array.from({ length: amount }, (_, i) => {
    const bucket = first + i;
    const covered = hourly ? bucket >= hourOf(started) && bucket <= hourOf(now) : bucket >= dayOf(started);
    const value = Object.fromEntries(points.filter(point => point.bucket === bucket).map(point => [point.metric, point.value]));
    return { label: hourly ? String(i).padStart(2, "0") + ":00" : dateString(bucket),
      ...Object.fromEntries(["pv", "uv", "official", "search"].map(metric => [metric, covered ? value[metric] ?? 0 : null])) };
  });
  const heat = Array.from({ length: 7 }, () => Array(24).fill(null));
  for (let h = Math.max(hourOf(start * day - offset), hourOf(started), hourOf(now - 90 * day));
    h <= Math.min(hourOf((end + 1) * day - offset) - 1, hourOf(now)); h++) {
    const date = new Date(h * hour + offset);
    heat[(date.getUTCDay() + 6) % 7][date.getUTCHours()] = 0;
  }
  for (const point of db.prepare("SELECT bucket,value FROM metrics WHERE unit='h' AND bucket BETWEEN ? AND ? AND scope='all' AND metric='pv'")
    .iterate(hourOf(start * day - offset), hourOf((end + 1) * day - offset) - 1)) {
    const date = new Date(point.bucket * hour + offset);
    heat[(date.getUTCDay() + 6) % 7][date.getUTCHours()] += point.value;
  }

  function breakdown(scope, metric, names = key => key, limit = 15) {
    return Object.entries(scoped(current, scope)).map(([key, entry]) => ({
      key, label: names(key), count: entry[metric] ?? 0, uv: available ? (entry.uv ?? 0) / available : null,
      previous: previous ? scoped(previous, scope)[key]?.[metric] ?? 0 : null,
    })).filter(item => item.count > 0).sort((a, b) => b.count - a.count).slice(0, limit);
  }
  const all = core(current, available);
  const { pending, suspect } = scoped(current, "quality");
  const volume = item => ({ uv: item?.uv ?? 0, pv: item?.pv ?? 0 });
  const counted = volume(current.all?.[""]);
  const quality = end < dayOf(store.qualityStarted) ? null : {
    started: store.qualityStarted, mixed: start * day - offset < store.qualityStarted && started < store.qualityStarted,
    counted, pending: volume(pending), suspect: volume(suspect),
    raw: {
      uv: counted.uv + (pending?.uv ?? 0) + (suspect?.uv ?? 0),
      pv: counted.pv + (pending?.pv ?? 0) + (suspect?.pv ?? 0),
    },
  };
  return {
    dates, started, quality, updated: store.lastFlush() || null, now, available, hourly, previousComparable: Boolean(previousCore),
    ipExcludedUntil: store.exclusionUntil(ip),
    totals: available ? { ...all, active: active.get(lastMinute - 4, lastMinute).n } : null,
    previous: previousCore ? { ...core(previousCore, length), active: active.get(lastMinute - 9, lastMinute - 5).n } : null,
    active: active.get(lastMinute - 4, lastMinute).n,
    trend, heat, searchDetailRate: ratio(total(current, "searchDetail"), total(current, "search")),
    countries: breakdown("country", "pv", countryName, 25), provinces: breakdown("province", "pv", provinceName, 35),
    countriesTotal: total(current, "pv"), provincesTotal: scoped(current, "country").CN?.pv ?? 0,
    sources: breakdown("source", "entrance"), domains: breakdown("domain", "entrance"),
    device: breakdown("device", "pv"), os: breakdown("os", "pv"), browser: breakdown("browser", "pv"),
    languages: breakdown("language", "pv"), pages: breakdown("page", "pv"),
    categories: scoped(current, "category"), funnel: scoped(current, "funnel")[""] ?? {},
    terms: Object.entries(scoped(current, "term")).map(([key, entry]) => ({ key, count: (entry.found ?? 0) + (entry.empty ?? 0), empty: entry.empty ?? 0 }))
      .sort((a, b) => b.count - a.count).slice(0, 15),
    emptyTerms: breakdown("term", "empty"),
  };
}
