import { CardGrid, useAnalyticsLayout } from "./analytics-layout";
import { useEffect, useState } from "react";
import "./analytics.css";
import "./search-panel.css";

type Bot = { name:string; group:string; hits:number; ok:number; verified:number|null; pages:number; last:string; errors:number };
type Referral = {label:string;count:number;source?:string};
type Report = {
  updated:string; since:string; bots:Bot[]; groups?:string[]; referrals:Referral[]; searchReferrals?:Referral[];
  coverage:{label:string;seen:number;total:number}[];
  trend:{date:string;counts:number[]}[];
};
const names:Record<string,string> = {
  Baiduspider:"百度", "360Spider":"360 搜索", SogouWebSpider:"搜狗网页",
  SogouWapSpider:"搜狗移动", YisouSpider:"神马", Bytespider:"字节跳动",
};
function Referrals({title, rows}:{title:string; rows:Referral[]}) {
  return <section className="analytics-panel"><h2>{title}</h2>
    {rows.map(r => <div key={r.label} className="crawl-rate">
      <span>{r.source && r.source + " · "}{r.label}</span>
      <progress aria-label={r.label} max={rows[0].count} value={r.count}/>{r.count}
    </div>)}
    {!rows.length && <p className="analytics-footnote">暂无可识别的{title}</p>}
  </section>;
}
export default function SearchPanel() {
  const layout = useAnalyticsLayout("search");
  const [data, setData] = useState<Report>();
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/analytics/crawlers", { signal:controller.signal, cache:"no-store" })
      .then(async response => {
        if (!response.ok) throw Error();
        setData((await response.json()).data);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [refresh]);
  const groups = data?.groups ?? ["搜索引擎", "AI 搜索", "AI 用户请求", "模型训练"];
  const peak = Math.max(1, ...data?.trend.map(day => day.counts.reduce((a,b) => a+b,0)) ?? []);
  return <div className="analytics crawl">
    <div className="analytics-meta">近 7 天 · 北京时间 · 每小时 07、37 分汇总 {data && " · 更新于 " + data.updated}
      <div className="analytics-layout-tools">{layout.controls}<button className="analytics-refresh" onClick={() => { setFailed(false); setRefresh(refresh+1); }}>刷新</button></div></div>
    {failed && <p role="alert">未能获取抓取报告，请稍后重试。</p>}
    {!data && !failed && <p role="status">正在读取抓取统计…</p>}
    {data && <>
      <CardGrid layout={layout} group="search" wide={["爬虫与用户请求"]} cards={{
        抓取趋势: <section className="analytics-panel"><h2>抓取趋势</h2>
          <div className="crawl-chart">{data.trend.map(({date,counts}) => {
            const total = counts.reduce((a,b) => a+b,0);
            const label = groups.map((g,i) => g+" "+counts[i]).join(" · ");
            return <div key={date} title={label} aria-label={date+" "+label}>
              <b>{date < data.since ? "—" : total}</b>
              {counts.map((n,i) => <i key={i} style={{height:120*n/peak}} />)}
              <span>{date.slice(5)}</span></div>;
          })}</div>
          <div className="crawl-key">{groups.map((g,i) => <span key={g}><i/>{g} {data.trend.reduce((sum,d) => sum+d.counts[i],0)}</span>)}</div>
        </section>,
        搜索抓取覆盖率: <section className="analytics-panel"><h2>搜索抓取覆盖率</h2>
          {data.coverage.map(c => <div className="crawl-rate" key={c.label}>{c.label}
            <progress aria-label={c.label} value={c.seen} max={c.total || 1}/>{c.seen} / {c.total}</div>)}
          <p className="analytics-footnote">仅计算搜索引擎和 AI 搜索成功读取的页面，按站点地图中的三语网址去重。抓取不代表收录。</p>
        </section>,
        搜索来源访问: <Referrals title="搜索来源访问" rows={data.searchReferrals ?? []}/>,
        "AI 推荐访问": <Referrals title="AI 推荐访问" rows={data.referrals}/>,
        爬虫与用户请求: <section className="analytics-panel"><h2>爬虫与用户请求</h2>
          <div className="analytics-source-wrap"><table className="analytics-sources">
            <thead><tr>{["爬虫标识","请求","页面数","最近访问","2xx","4xx / 5xx","IP 段匹配"].map(t => <th key={t}>{t}</th>)}</tr></thead>
            {[...groups].sort((a,b) => Number(b==="国内搜索")-Number(a==="国内搜索")).map(group => {
              const bots = data.bots.filter(b => b.group === group);
              return <tbody key={group}>
                <tr className="crawl-group"><th scope="rowgroup" colSpan={7}>{group} · {bots.reduce((n,b)=>n+b.hits,0)} 次</th></tr>
                {bots.map(b => <tr key={b.name}>
                  <th scope="row">{names[b.name] ?? b.name}{names[b.name] && <small>{b.name}</small>}</th>
                  <td>{b.hits}</td><td>{b.pages}</td><td>{b.last}</td><td>{b.ok}</td>
                  <td>{b.errors}</td><td>{b.verified ?? "—"}</td></tr>)}
              </tbody>;
            })}
          </table></div>
          <p className="analytics-footnote">日志自 {data.since} 起可用。按请求标识汇总，可能被仿冒。匹配数仅计入有来源 IP 且符合官方网段的请求，— 表示未核验。新增标识不回溯。</p>
        </section>,
      }} />
      <p className="analytics-footnote">按来源域名统计落地次数，不是独立访客数或爬虫请求。未传递来源的访问无法归因。</p>
    </>}
  </div>;
}
