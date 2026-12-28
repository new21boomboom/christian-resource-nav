import { useEffect, useState } from "react";
import "./analytics.css";
import "./search-panel.css";

type Bot = { name:string; group:string; hits:number; ok:number; verified:number|null; pages:number; last:string; errors:number };
type Report = {
  updated:string; since:string; bots:Bot[]; referrals:{label:string;count:number}[];
  coverage:{label:string;seen:number;total:number}[];
  trend:{date:string;counts:number[]}[];
};
const groups = ["搜索引擎", "AI 搜索", "AI 用户请求", "模型训练"];
export default function SearchPanel() {
  const [data, setData] = useState<Report>();
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch("/api/admin/analytics/crawlers", { signal:controller.signal, cache:"no-store" })
      .then(async response => {
        if (!response.ok) throw Error();
        setData((await response.json()).data);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [refresh]);
  const peak = Math.max(1, ...data?.trend.map(day => day.counts.reduce((a,b) => a+b,0)) ?? []);
  return <div className="analytics crawl">
    <div className="analytics-meta">近 7 天 · 北京时间 {data && " · 汇总于 " + data.updated}
      <button className="analytics-refresh" onClick={() => setRefresh(refresh+1)}>刷新</button></div>
    {failed && <p role="alert">未能获取抓取报告，请稍后重试。</p>}
    {!data && !failed && <p role="status">正在读取抓取统计…</p>}
    {data && <>
      <div className="analytics-grid">
        <section className="analytics-panel"><h2>抓取趋势</h2>
          <div className="crawl-chart">{data.trend.map(({date,counts}) => {
            const total = counts.reduce((a,b) => a+b,0);
            const label = groups.map((g,i) => g+" "+counts[i]).join(" · ");
            return <div key={date} title={label} aria-label={date+" "+label}>
              <b>{date < data.since ? "—" : total}</b>
              {counts.map((n,i) => <i key={i} style={{height:120*n/peak}} />)}
              <span>{date.slice(5)}</span></div>;
          })}</div>
          <div className="crawl-key">{groups.map((g,i) => <span key={g}><i/>{g} {data.trend.reduce((sum,d) => sum+d.counts[i],0)}</span>)}</div>
        </section>
        <section className="analytics-panel"><h2>搜索抓取覆盖率</h2>
          {data.coverage.map(c => <div className="crawl-rate" key={c.label}>{c.label}
            <progress value={c.seen} max={c.total || 1}/>{c.seen} / {c.total}</div>)}
          <p className="analytics-footnote">仅计算搜索引擎和 AI 搜索成功读取的页面，按站点地图中的三语网址去重。抓取不代表收录。</p>
        </section>
      </div>
      <section className="analytics-panel"><h2>爬虫与用户请求</h2>
        <div className="analytics-source-wrap"><table className="analytics-sources">
          <thead><tr>{["标识","用途","请求","2xx","4xx / 5xx","页面数","IP 段匹配","最近访问"].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{data.bots.map(b => <tr key={b.name}><td>{b.name}</td><td>{b.group}</td><td>{b.hits}</td><td>{b.ok}</td>
            <td>{b.errors}</td><td>{b.pages}</td><td>{b.verified ?? "—"}</td><td>{b.last}</td></tr>)}</tbody>
        </table></div>
        <p className="analytics-footnote">日志自 {data.since} 起可用。按请求标识汇总，可能被仿冒。匹配数仅计入有来源 IP 且符合官方网段的请求，— 表示未核验。新增标识不回溯。</p>
      </section>
      <section className="analytics-panel"><h2>AI 推荐访问</h2>
        {data.referrals.map(r => <div key={r.label} className="crawl-rate">{r.label}<progress max={data.referrals[0].count} value={r.count}/>{r.count}</div>)}
        {!data.referrals.length && <p>暂无可识别的 AI 推荐访问</p>}
        <p className="analytics-footnote">取自访问统计，按来源域名统计落地次数，不是独立访客数。未传递来源的访问无法归因。</p>
      </section>
    </>}
  </div>;
}
