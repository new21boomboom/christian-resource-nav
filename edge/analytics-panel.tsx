import { CardGrid, useAnalyticsLayout } from "./analytics-layout";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { AdminPagination } from "@/components/admin-pagination";
import { ResourceLogo } from "@/components/resource-logo";
import "./analytics.css";

type Metric = "uv" | "pv" | "perVisitor" | "official" | "search" | "emptyRate" | "clickRate" | "active";
type Totals = Record<Metric, number | null>;
type Row = { key: string; label: string; count: number; uv: number | null; previous: number | null };
type Point = { label: string; uv: number | null; pv: number | null; official: number | null; search: number | null };
type Report = {
  quality?: null | ({ started: number; mixed: boolean } & Record<"raw" | "counted" | "pending" | "suspect", { uv: number; pv: number }>);
  dates: [string, string]; started: number; updated: number | null; now: number; available: number; hourly: boolean;
  totals: Totals | null; previous: Totals | null; active: number; ipExcludedUntil: number | null; trend: Point[];
  heat: (number | null)[][]; searchDetailRate: number | null;
  countries: Row[]; provinces: Row[]; countriesTotal: number; provincesTotal: number;
  sources: Row[]; domains: Row[]; browser: Row[]; device: Row[]; os: Row[]; languages: Row[]; pages: Row[];
  categories: Record<string, Partial<Record<"pv" | "detail" | "official", number>>>;
  funnel: Partial<Record<"list" | "detail" | "official", number>>;
  terms: { key: string; count: number; empty: number }[]; emptyTerms: Row[];
};
type ResourceRow = {
  id: number; name: string; logo: string | null; slug: string | null; pv: number;
  official: number; rate: number | null; description: number; appStore: number; googlePlay: number;
  growth: number; change: number | null;
};
type Resources = { rows: ResourceRow[]; top: ResourceRow[]; page: number; total: number; comparable: boolean };

const number = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 1 });
const time = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" });
const palette = ["#207e69", "#5865b5", "#a45230", "#a1517c", "#467b9e", "#8b721c", "#6a5a86", "#568980", "#969c9b"];
const pageLabels: Record<string, string> = { home:"首页", topic:"原创专题", category:"分类页", detail:"详情页", about:"关于本站", "faith-statement":"信仰声明", submit:"投稿" };
const periodOptions = [["today","今日"],["yesterday","昨日"],["7","近 7 天"],["30","近 30 天"],["90","近 90 天"],["custom","自定义"]] as const;
const metrics: [Metric, string, string][] = [
  ["uv", "访客数 UV", "每天按网络和浏览器特征估算，跨日显示日均值"],
  ["pv", "浏览量 PV", "公开页面实际展示的次数"],
  ["official", "官网点击", "前往官方网站主按钮的点击次数"],
  ["search", "站内搜索", "主动提交并成功取得结果的搜索"],
  ["perVisitor", "人均浏览量", "浏览量 ÷ 每日访客数之和"],
  ["emptyRate", "搜索无结果率", "无结果搜索 ÷ 有效搜索"],
  ["clickRate", "官网点击率", "有官网点击的详情浏览 ÷ 全部详情浏览"],
  ["active", "近 5 分钟活跃", "最近 5 分钟有浏览或操作的访客估算"],
];

function n(value: number | null | undefined) { return value === null || value === undefined ? "—" : number.format(value); }
function pct(value: number | null | undefined) { return value === null || value === undefined ? "—" : percent.format(value); }
function Delta({ value }: { value: number | null }) {
  if (value === null) return <small className="analytics-delta">暂无可比数据</small>;
  return <small className="analytics-delta" data-direction={value > 0 ? "up" : value < 0 ? "down" : "flat"}>
    {value > 0 ? "↑ " : value < 0 ? "↓ " : ""}{pct(Math.abs(value))}{!value && " · 持平"}
  </small>;
}
function change(value: number | null | undefined, prev: number | null | undefined) {
  return prev && value !== null && value !== undefined ? (value - prev) / prev : null;
}
function Empty({ text = "此时段暂无数据" }: { text?: string }) { return <p className="analytics-empty">{text}</p>; }
function Panel({ title, controls, children, className = "" }: { title: string; controls?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={"analytics-panel " + className}><div className="analytics-panel-head"><h2>{title}</h2>{controls}</div>{children}</section>;
}

async function read<T>(path: string, query: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path + "?" + query, { cache: "no-store", signal });
  const body = await response.json();
  if (!response.ok || !body.ok) throw new Error(body.error?.message || "无法读取访问统计");
  return body.data;
}

function Trend({ data }: { data: Report }) {
  const names = { pv:"浏览量", uv:"访客数", official:"官网点击", search:"搜索次数" } as const;
  const keys = Object.keys(names) as (keyof typeof names)[];
  const [hidden, setHidden] = useState<(keyof typeof names)[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const enabled = keys.filter(key => !hidden.includes(key));
  const peak = Math.max(1, ...data.trend.flatMap(point => enabled.map(key => point[key] ?? 0)));
  const max = Math.ceil(peak / Math.pow(10, Math.floor(Math.log10(peak)))) * Math.pow(10, Math.floor(Math.log10(peak)));
  const width = 680, height = 222, left = 45, right = 24, bottom = 30, top = 12;
  const placeholder = (data.trend.length - 1) || 1;
  const x = (i: number) => left + (i / placeholder) * (width - right - left);
  const y = (value: number) => height - bottom - value / max * (height - bottom - top);
  const i = Math.min(cursor ?? Math.max(0, data.trend.findLastIndex(point => point.pv !== null)), placeholder);
  const selected = data.trend[i];
  if (!data.available || !data.trend.some(point => (point.pv ?? 0) > 0)) return <Empty />;
  return <>
    <div className="analytics-switch" role="group" aria-label="显示曲线">
      {keys.map((key, index) => <button key={key} type="button" aria-pressed={!hidden.includes(key)}
        onClick={() => setHidden(hidden.includes(key) ? hidden.filter(item => item !== key) : hidden.length < keys.length - 1 ? [...hidden, key] : hidden)}>
        <i style={{ background: palette[index] }} />{names[key]}
      </button>)}
    </div>
    <svg className="analytics-trend" viewBox={"0 0 " + width + " " + height} role="img" aria-label="访问趋势折线图"
      onPointerDown={event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        setCursor(Math.max(0, Math.min(placeholder, Math.round((((event.clientX - bounds.left) * width / bounds.width - left) / (width - left - right)) * placeholder))));
      }} onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        setCursor(Math.max(0, Math.min(placeholder, Math.round((((event.clientX - bounds.left) * width / bounds.width - left) / (width - left - right)) * placeholder))));
      }}>
      {[0,.25,.5,.75,1].map(ratio => <g key={ratio}><line x1={left} x2={width - right} y1={y(max * ratio)} y2={y(max * ratio)} />
        <text x={left - 7} y={y(max * ratio) + 4} textAnchor="end">{new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 1 }).format(max * ratio)}</text></g>)}
      {data.trend.map((point, index) => (index % Math.ceil(placeholder / 5) === 0 || index === placeholder) &&
        <text key={point.label} x={x(index)} y={height - 9} textAnchor="middle">{data.hourly ? point.label : point.label.slice(5)}</text>)}
      {enabled.map(key => {
        const values = data.trend.flatMap((point, index) => point[key] === null ? [] : [{ value: point[key], index }]);
        const color = palette[keys.indexOf(key)];
        return <g key={key}><polyline points={values.map(({ value, index }) => x(index) + "," + y(value)).join(" ")} stroke={color} />
          {values.length === 1 && <circle cx={x(values[0].index)} cy={y(values[0].value)} r="4" fill={color} />}</g>;
      })}
      <line className="analytics-marker" x1={x(i)} x2={x(i)} y1={top} y2={height - bottom} />
    </svg>
    <input className="analytics-scrub" type="range" aria-label="选择趋势图时间" aria-valuetext={selected?.label} min="0" max={placeholder} value={i} onChange={event => setCursor(Number(event.target.value))} />
    {selected && <div className="analytics-point"><strong>{selected.label}</strong>{enabled.map(key =>
      <span key={key}>{names[key]} <b>{n(selected[key])}</b></span>)}</div>}
  </>;
}

function Donut({ rows, map = {} }: { rows: Row[]; map?: Record<string, string> }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (!total) return <Empty />;
  const stops = rows.map((row, index) => {
    const start = rows.slice(0, index).reduce((sum, item) => sum + item.count, 0) / total * 100;
    const color = palette[index % palette.length];
    return color + " " + start + "% " + (start + row.count / total * 100) + "%";
  });
  return <div className="analytics-donut-layout">
    <div className="analytics-donut" aria-hidden="true" style={{ background: "conic-gradient(" + stops.join(",") + ")" }}><div><strong>{n(total)}</strong><span>合计</span></div></div>
    <ul className="analytics-legend">{rows.map((row, index) => <li key={row.key}><i style={{ background: palette[index % palette.length] }} />
      <span>{map[row.key] ?? row.label}</span><strong>{pct(row.count / total)}</strong><small>{n(row.count)}</small></li>)}</ul>
  </div>;
}

function Bars({ rows, total, uv = false }: { rows: { key: string; label: string; count: number; uv?: number | null; color?: string }[]; total?: number; uv?: boolean }) {
  if (!rows.length || !rows.some(row => row.count)) return <Empty />;
  const max = Math.max(1, ...rows.map(row => row.count));
  return <ul className="analytics-bars">{rows.map(row => <li key={row.key}>
    <div><span title={row.label}>{row.label}</span><b>{n(row.count)}</b>{total ? <small>{pct(row.count / total)}</small> : null}{uv && row.uv !== undefined ? <small>日均访客 {n(row.uv)}</small> : null}</div>
    <div aria-hidden="true"><i style={{ "--fill": row.count / max * 100 + "%", "--bar": row.color ?? palette[0] } as CSSProperties} /></div>
  </li>)}</ul>;
}
function Heat({ hours }: { hours: Report["heat"] }) {
  const peak = Math.max(1, ...hours.flat().map(value => value ?? 0));
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const [selection, setSelection] = useState<[number, number] | null>(null);
  return <><div className="analytics-heat" role="group" aria-label="各星期时段浏览量">
    {hours.map((row, d) => <div className="analytics-heat-row" key={d}><span>{weekdays[d]}</span>{row.map((count, h) =>
      <button type="button" disabled={count === null} key={h} style={{ "--intensity": count === null ? 0 : .09 + .86 * (count / peak) } as CSSProperties}
        title={weekdays[d] + " " + h + " 时 · " + n(count)} aria-label={weekdays[d] + " " + h + " 时 " + n(count) + " 次浏览"}
        tabIndex={(selection ? selection[0] === d && selection[1] === h : h === row.findIndex(item => item !== null)) ? 0 : -1}
        onKeyDown={event => {
          const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-24, ArrowDown:24 }[event.key];
          if (!step) return;
          event.preventDefault();
          const target = d * 24 + h + step;
          const buttons = event.currentTarget.closest(".analytics-heat")?.querySelectorAll("button");
          if (buttons?.[target] && !buttons[target].disabled) buttons[target].focus();
        }}
        onFocus={() => setSelection([d, h])} onClick={() => setSelection([d, h])} />)}</div>)}
    <div className="analytics-heat-hours" aria-hidden="true"><span />{["00", "04", "08", "12", "16", "20"].map(h => <small key={h}>{h}:00</small>)}</div>
  </div><p className="analytics-footnote">{selection ? weekdays[selection[0]] + " " + selection[1] + " 时 · " + n(hours[selection[0]][selection[1]]) + " 次浏览" : "深色表示浏览较多。小时数据保留 90 天。"}</p></>;
}

function ResourceTable({ data, sort, setSort, setPage }: { data: Resources; sort: string; setSort: (sort: string) => void; setPage: (page: number) => void }) {
  const choices = [["pv","详情浏览"],["official","官网点击"],["rate","点击率"],["growth","增长量"]] as const;
  const columns = ["详情浏览","官网","点击率","介绍链接","App Store","Google Play","较上期"];
  return <Panel title="热门资源" className="analytics-wide" controls={<select aria-label="资源排行方式" value={sort} onChange={event => setSort(event.target.value)}>
    {choices.map(([value, title]) => <option key={value} value={value} disabled={value === "growth" && !data.comparable}>{title}</option>)}
  </select>}>
    <Bars rows={data.top.map(row => ({ key: String(row.id), label: row.name, count: sort === "rate" ? Math.round((row.rate ?? 0) * 100) :
      sort === "official" ? row.official : sort === "growth" && data.comparable ? Math.max(0, row.growth) : row.pv }))} />
    {sort === "rate" && <p className="analytics-footnote">条形图以百分数表示，仅显示详情浏览至少 20 次的资源。</p>}
    {!!data.rows.length && <div className="analytics-resource-wrap"><table className="analytics-resource"><thead><tr><th scope="col">资源</th>{columns.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{data.rows.map(row => <tr key={row.id}>
        <th scope="row"><ResourceLogo name={row.name} path={row.logo} className="analytics-resource-logo" />
          {row.slug ? <a href={"/sites/" + encodeURIComponent(row.slug)} target="_blank" rel="noreferrer">{row.name}</a> : <span>{row.name} <small>已下架</small></span>}</th>
        {[n(row.pv),n(row.official),pct(row.rate),n(row.description),n(row.appStore),n(row.googlePlay),row.change === null ? "—" : (row.change > 0 ? "+" : "") + pct(row.change)]
          .map((value, i) => <td key={columns[i]} data-label={columns[i]}>{value}</td>)}
      </tr>)}</tbody>
    </table></div>}
    <AdminPagination label="热门资源分页" page={data.page} hasNext={data.page * 10 < data.total}
      goTo={next => setPage(next === "last" ? Math.ceil(data.total / 10) : next)} />
  </Panel>;
}

export default function AnalyticsPanel() {
  const layout = useAnalyticsLayout("overview");
  const [period, setPeriod] = useState<string>("7");
  const today = dayFormat.format(new Date());
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [custom, setCustom] = useState({ start: today, end: today });
  const [sort, setSort] = useState("pv");
  const [page, setPage] = useState(1);
  const [region, setRegion] = useState<"countries" | "provinces">("countries");
  const [segment, setSegment] = useState<"device" | "browser" | "os" | "languages" | "pages">("device");
  const [category, setCategory] = useState<"pv" | "detail" | "official">("pv");
  const [refresh, setRefresh] = useState(0);
  const [report, setReport] = useState<{ query: string; data: Report }>();
  const [resources, setResources] = useState<{ query: string; data: Resources }>();
  const [problem, setProblem] = useState("");
  const [resourceProblem, setResourceProblem] = useState("");
  const query = new URLSearchParams({ range: period, ...(period === "custom" ? custom : {}) }).toString();
  const resourceQuery = query + "&sort=" + sort + "&page=" + page;
  const data = report?.query === query ? report.data : undefined;
  const resourceData = resources?.query === resourceQuery ? resources.data : undefined;
  useEffect(() => {
    let controller: AbortController;
    const update = () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      read<Report>("/api/admin/analytics", query, signal).then(data => {
        if (!signal.aborted) { setReport({ query, data }); setProblem(""); }
      }).catch(error => { if (!signal.aborted) setProblem(error.message); });
    };
    update();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") update(); }, 60_000);
    return () => { clearInterval(timer); controller?.abort(); };
  }, [query, refresh]);
  useEffect(() => {
    let controller: AbortController;
    const update = () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      read<Resources>("/api/admin/analytics/resources", resourceQuery, signal).then(data => {
        if (!signal.aborted) { setResources({ query: resourceQuery, data }); setResourceProblem(""); }
      }).catch(error => { if (!signal.aborted) setResourceProblem(error.message); });
    };
    update();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") update(); }, 60_000);
    return () => { clearInterval(timer); controller?.abort(); };
  }, [resourceQuery, refresh]);

  const categoryNames = [["category-1","圣经与查经","#c8605a"],["category-5","APP与软件","#bf752f"],["category-7","赞美诗歌","#a98422"],["category-2","在线学习","#4d8850"],["category-6","媒体与社区","#387aab"],["category-3","教会与机构","#5758a5"],["category-4","神学院校","#925bab"]];
  const map = segment === "languages" ? { "zh-Hans":"简体中文", "zh-Hant":"繁体中文", en:"英文" } : segment === "pages" ? pageLabels : {};
  const totalLandings = data?.sources.reduce((sum, row) => sum + row.count, 0) ?? 0;
  const quality = data?.quality;
  const filtered = quality && !quality.mixed;
  const rangeDays = data ? (Date.parse(data.dates[1]) - Date.parse(data.dates[0])) / 86400000 + 1 : 0;
  const activeLeft = data?.ipExcludedUntil ? Math.max(0, Math.ceil((data.ipExcludedUntil - data.now) / 60000)) : null;
  const customDays = (Date.parse(end) - Date.parse(start)) / 86400000;

  return <div className="analytics">
    <div className="analytics-toolbar">
      <div className="analytics-switch" role="group" aria-label="统计时段">{periodOptions.map(([value, label]) =>
        <button key={value} type="button" aria-pressed={period === value} onClick={() => { setPeriod(value); setPage(1); setSort("pv"); setProblem(""); }}>{label}</button>)}</div>
      <div className="analytics-layout-tools">{layout.controls}<button type="button" className="comment-secondary analytics-refresh" onClick={() => setRefresh(item => item + 1)}><RefreshCw aria-hidden="true" />刷新</button></div>
    </div>
    {period === "custom" && <form className="analytics-date" onSubmit={event => {
      event.preventDefault(); setCustom({ start, end }); setPage(1); setSort("pv"); setProblem("");
    }}><label>开始日期 <input type="date" value={start} max={end || today} onChange={event => setStart(event.target.value)} required /></label>
      <label>结束日期 <input type="date" value={end} max={today} min={start} onChange={event => setEnd(event.target.value)} required /></label>
      <button type="submit" className="comment-secondary" disabled={!Number.isFinite(customDays) || customDays < 0 || customDays >= 90}>应用</button></form>}
    <div className="analytics-meta"><span>{data ? data.dates.join(" 至 ") + " · 北京时间" : "北京时间"}
      {data?.updated ? " · 最近入库 " + time.format(data.updated) : ""}</span>
      {activeLeft !== null && <span className="analytics-shield"><ShieldCheck aria-hidden="true" />当前网络已排除 · 剩余 {Math.floor(activeLeft / 60)} 小时 {activeLeft % 60} 分钟</span>}</div>
    {problem && <div className="admin-alert error" role="alert">{problem}</div>}
    {!data && !problem && <p role="status" className="analytics-empty">正在读取访问统计…</p>}
    {data && <>
      {data.available < rangeDays && <p className="analytics-footnote">采集从 {time.format(data.started)} 开始，之前的日期没有数据。</p>}
      <CardGrid layout={layout} group="metrics" cards={Object.fromEntries(metrics.map(([metric, title, description]) => {
        const value = metric === "active" ? data.active : data.totals?.[metric];
        return [title, <article key={metric} className="analytics-kpi"><div>{metric === "uv" ? (rangeDays > 1 ? "日均" : "") + (filtered ? "有效访客 UV" : "访客数 UV") : metric === "pv" && filtered ? "有效浏览量 PV" : title}</div>
          <strong>{metric.endsWith("Rate") ? pct(value) : n(value)}</strong><p>{metric === "pv" && quality ? "不含待确认及疑似自动化浏览" : description}</p>
          <Delta value={change(value, data.previous?.[metric])} />
        </article>];
      }))} />
      {resourceProblem && <div className="admin-alert error" role="alert">{resourceProblem}</div>}
      <CardGrid layout={layout} group="charts" wide={["访问质量", "访问时段", "热门资源"]} cards={{
        访问质量: quality && <section className="analytics-panel analytics-quality">
          <div className="analytics-panel-head"><h2>访问质量</h2><span>{rangeDays > 1 ? "访客按日累加 · 浏览量为合计" : "访客按日去重"}</span></div>
          <dl>{([["raw", "原始访问"], ["counted", filtered ? "有效访问" : "计入统计"], ["pending", "待确认"], ["suspect", "疑似自动化"]] as const).map(([key, label]) =>
            <div key={key}><dt>{label}</dt><dd><strong>{n(quality[key].uv)}</strong> 访客 · {n(quality[key].pv)} 浏览</dd></div>)}</dl>
          <p className="analytics-footnote">点击、滑动、键盘操作、站内跳转或停留阅读可确认访问。未确认不等于机器人。
            {quality.mixed && <> 自 {time.format(quality.started)} 起区分访问质量，此前数据按原口径计入。</>}</p>
        </section>,
        访问趋势: <Panel title="访问趋势"><Trend key={query} data={data} /></Panel>,
        访问地区: <Panel title="访问地区" controls={<select aria-label="地区维度" value={region} onChange={event => setRegion(event.target.value as typeof region)}><option value="countries">国家和地区</option><option value="provinces">中国大陆省份</option></select>}>
          <Bars rows={data[region]} total={region === "countries" ? data.countriesTotal : data.provincesTotal} uv />
          <p className="analytics-footnote">地区为 IP 估算。<a href="https://db-ip.com/" target="_blank" rel="noreferrer">IP Geolocation by DB-IP</a></p>
        </Panel>,
        设备及语言: <Panel title="设备及语言" controls={<select aria-label="访问端维度" value={segment} onChange={event => setSegment(event.target.value as typeof segment)}>
          <option value="device">设备</option><option value="browser">浏览器</option><option value="os">操作系统</option><option value="languages">语言</option><option value="pages">页面类型</option></select>}>
          <Donut rows={data[segment]} map={map} />
        </Panel>,
        访问来源: <Panel title="访问来源"><Donut rows={data.sources} />
          {data.domains.length > 0 && <div className="analytics-source-wrap"><table className="analytics-sources"><thead><tr><th>来源域名</th><th>落地访问</th><th>占比</th><th>较上期</th></tr></thead><tbody>
            {data.domains.map(row => <tr key={row.key}><th scope="row">{row.label}</th><td>{n(row.count)}</td><td>{pct(row.count / totalLandings)}</td><td>{row.previous ? (row.count > row.previous ? "+" : "") + pct((row.count - row.previous) / row.previous) : "—"}</td></tr>)}
          </tbody></table></div>}</Panel>,
        访问时段: <Panel title="访问时段" className="analytics-wide"><Heat key={query} hours={data.heat} /></Panel>,
        热门资源: resourceData ? <ResourceTable data={resourceData} sort={sort} setSort={value => { setSort(value); setPage(1); }} setPage={setPage} /> :
          <Panel title="热门资源" className="analytics-wide"><Empty text={resourceProblem ? "无法读取资源排行" : "正在读取资源排行…"} /></Panel>,
        分类热度: <Panel title="分类热度" controls={<select aria-label="分类排行指标" value={category} onChange={event => setCategory(event.target.value as typeof category)}>
          <option value="pv">分类页浏览</option><option value="detail">进入详情</option><option value="official">官网点击</option>
        </select>}>
          <Bars rows={[...categoryNames, ...(category === "pv" ? [] : [["home","首页","#788781"],["search","站内搜索","#788781"],["direct","直接或其他详情入口","#788781"]])]
            .map(([key, label, color]) => ({ key, label, color, count: data.categories[key]?.[category] ?? 0 }))} />
        </Panel>,
        首页和分类页转化: <Panel title="首页和分类页转化">
          <Bars total={data.funnel.list} rows={[["list","浏览首页或分类页"],["detail","进入资源详情"],["official","点击前往官网"]]
            .map(([key, label]) => ({ key, label, count: data.funnel[key as keyof Report["funnel"]] ?? 0 }))} />
          <p className="analytics-footnote">以一次列表浏览为起点，关联同一浏览器 30 分钟内的后续操作。</p>
        </Panel>,
        热门搜索词: <Panel title="热门搜索词"><Bars rows={data.terms.map(row => ({ ...row, label: row.key }))} />
          <p className="analytics-footnote">搜索后进入详情的比例 {pct(data.searchDetailRate)}。关键词从首次有效搜索起统计，保留 90 天。</p>
        </Panel>,
        无结果搜索词: <Panel title="无结果搜索词"><Bars rows={data.emptyTerms} /></Panel>,
      }} />
    </>}
  </div>;
}
