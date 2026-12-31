import { useLocale } from "@/lib/i18n/context";
import { localePath, locales } from "@/lib/i18n/locales";

type Counts = { total: number; direct: number; partial: number; blocked: number; unknown: number };
type Result = { name: string; slug: string; median: number; size: number; latest: number; at: string; success: number; rounds: number };
export type Report = {
  updated: string; since: string | null; measured: number; successes: number[]; rounds: number; totals: Counts;
  groups: (Counts & { title: string; path: string; fastest: Result[] })[];
};

const rate = (n: number, total: number) => total ? (100 * n / total).toFixed(1) + "%" : "—";

export function AccessReport({ data }: { data: Report }) {
  const locale = useLocale();
  const t = (...labels: string[]) => labels[locales.indexOf(locale)];
  const networks = [t("电信","電信","China Telecom"), t("联通","聯通","China Unicom"), t("移动","移動","China Mobile")];
  const cells = (c: Counts) => <>
    <td>{c.total}</td><td>{c.direct}</td><td>{c.partial}</td><td>{c.blocked}</td><td>{c.unknown}</td><td>{rate(c.direct,c.total)}</td>
  </>;
  return <section className="access-report">
    <h2>{t("各分类直连情况","各分類直連情況","Access by category")}</h2>
    <div className="report-scroll" tabIndex={0}>
      <table>
        <thead><tr>
          {[t("分类","分類","Category"), t("收录","收錄","Sites"), t("直连","直連","Direct"), t("部分","部分","Partial"),
            t("不可直连","不可直連","No direct"), t("未测","未測","Untested"), t("直连率","直連率","Direct %")].map(label => <th key={label} scope="col">{label}</th>)}
        </tr></thead>
        <tbody>{data.groups.map(g => <tr key={g.path}><th scope="row"><a href={localePath(g.path, locale)}>{g.title}</a></th>{cells(g)}</tr>)}</tbody>
        <tfoot><tr><th scope="row">{t("全站去重","全站去重","Unique sites")}</th>{cells(data.totals)}</tr></tfoot>
      </table>
    </div>
    <p>{t("直连率为标记「可直连」的网站占比，含人工标注。一个网站可能属于多个分类，全站只计一次。",
      "直連率為標記「可直連」的網站佔比，含人工標註。一個網站可能屬於多個分類，全站只計一次。",
      "Direct % uses the directory labels, including manual reviews. Sites can appear in multiple categories but count once overall.")}</p>
    <h2>{t("三网响应情况 · 近 30 天","三網回應情況 · 近 30 天","Network responses · last 30 days")}</h2>
    {data.since ? <>
      <p>{t("最早样本","最早樣本","First sample")} {data.since} UTC+8 · {data.measured} {t("个网站","個網站","sites")} · {data.rounds} {t("轮有效探测","輪有效探測","valid rounds")}</p>
      <dl>{networks.map((label,i) => <div key={label}><dt>{label}</dt><dd>{rate(data.successes[i], data.rounds)}</dd></div>)}</dl>
    </> : <p>{t("等待首轮有效探测。","等待首輪有效探測。","Waiting for the first valid round.")}</p>}
    <p>{t("按运营商统计返回 HTTP 2xx 的比例。超时、跳转和错误页不计为成功。探测节点随轮次变化，样本少时仅供参考。",
      "按電信業者統計回傳 HTTP 2xx 的比例。逾時、重新導向和錯誤頁不計為成功。探測節點隨輪次變化，樣本少時僅供參考。",
      "Share of HTTP 2xx responses per network. Timeouts, redirects and errors do not count as successes. Locations vary and small samples are provisional.")}</p>
    <h2>{t("各分类响应较快的网站","各分類回應較快的網站","Faster responses by category")}</h2>
    <p>{t("每类最多列出 5 个可直连网站。最近一轮须在 48 小时内，三网均返回 2xx 且耗时完整。每轮取三网平均值，按近 7 天有效轮次的中位数排列。",
      "每類最多列出 5 個可直連網站。最近一輪須在 48 小時內，三網均回傳 2xx 且耗時完整。每輪取三網平均值，按近 7 天有效輪次的中位數排列。",
      "Up to five direct sites per category. The latest round must be within 48 hours with three timed 2xx responses. Sites are ordered by the seven-day median of the three-network mean per qualifying round.")}</p>
    {data.groups.map(g => <section key={g.path}>
      <h3>{g.title}</h3>
      {g.fastest.length ? <div className="report-scroll" tabIndex={0}><table>
        <thead><tr>{[t("网站","網站","Site"), t("最近均值","最近均值","Latest mean"), t("7 天中位数","7 天中位數","7d median"), t("7 天样本","7 天樣本","7d rounds"), t("30 天成功 / 总轮次","30 天成功 / 總輪次","30d passes / rounds")].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{g.fastest.map(row => <tr key={row.slug}>
          <th scope="row"><a href={localePath("/sites/" + row.slug, locale)}>{row.name}</a><small>{row.at}</small></th>
          <td>{row.latest} ms</td><td>{row.median} ms</td><td>{row.size}</td>
          <td>{row.success} / {row.rounds} · {rate(row.success,row.rounds)}</td>
        </tr>)}</tbody>
      </table></div> : <p>{t("暂无符合条件的样本。","暫無符合條件的樣本。","No qualifying samples yet.")}</p>}
    </section>)}
    <h2>{t("数据怎么来的？","資料怎麼來的？","How we measure")}</h2>
    <p>{t("恩典导航通过 Globalping 的中国大陆节点，通常每天请求一次所收录中文页的官网入口，要求返回前 2 KB。对照异常或节点不匹配的轮次不计入。30 天成功率要求同轮三网均返回 2xx。网站直连标签只判断网络能否连通，因此可能与这里的成功率不同。",
      "恩典導航透過 Globalping 的中國大陸節點，通常每天請求一次所收錄中文頁的官網入口，要求回傳前 2 KB。對照異常或節點不符的輪次不計入。30 天成功率要求同輪三網均回傳 2xx。網站直連標籤只判斷網路能否連通，因此可能與這裡的成功率不同。",
      "GraceMap normally checks each entry listed on the Chinese site once a day using Globalping probes in mainland China, requesting the first 2 KB. Invalid controls and mismatched probes are excluded. A 30-day pass requires 2xx on all three networks. Directory labels measure reachability, not this stricter test.")}</p>
    <p>{t("以上时间均为北京时间。数据每小时汇总。HTTP 耗时不等于整页加载时间，2xx 也不能保证页面内容、音视频或 App 可用。",
      "以上時間均為北京時間。資料每小時彙整。HTTP 耗時不等於整頁載入時間，2xx 也不能保證頁面內容、影音或 App 可用。",
      "Updated hourly. All times are UTC+8. HTTP timings do not measure full page loads. A 2xx response does not guarantee usable content, streaming or app access.")}</p>
  </section>;
}
