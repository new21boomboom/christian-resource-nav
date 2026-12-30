import { useRef, useState, type FormEvent } from "react";
import { MainlandLatency } from "@/components/mainland-latency";
import { StatusTime } from "@/components/health-indicator";
import { broadcastHealthChange } from "@/lib/health-refresh";
import { healthLabels, mainlandAccessLabels } from "@/lib/site-status";
import { mainlandAccessStatuses, type MainlandAccessEntry, type MainlandAccessStatus } from "@/lib/types";

import { AdminSiteList, adminSiteRequest } from "./admin-site-list";

const endpoint = "/api/admin/mainland-access";
type MainlandChoice = MainlandAccessStatus | "AUTO";
type HealthChoice = "UP" | "DOWN" | "AUTO";
type SavedStatus = Omit<MainlandAccessEntry, "slug" | "name" | "url">;

function StatusRow({ site }: { site: MainlandAccessEntry }) {
  const [current, setCurrent] = useState(site);
  const [mainland, setMainland] = useState<MainlandChoice>(site.manual ? site.status : "AUTO");
  const [health, setHealth] = useState<HealthChoice>(site.manualHealthStatus ?? "AUTO");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const pending = useRef(false);
  const pendingMainlandLabel = !current.probeCheckedAt ? "未探测" :
    /本站自动探测.*未连通$/.test(current.probeSummary ?? "") ? "暂无法判断" : "待复测";
  const autoHealthLabel = current.autoHealthStatus === "UNKNOWN" && current.autoHealthCheckedAt
    ? "待复测" : healthLabels[current.autoHealthStatus];
  const mainlandLabel = !current.manual && current.status === "UNTESTED"
    ? pendingMainlandLabel
    : mainlandAccessLabels[current.status];

  async function save(event: FormEvent<HTMLFormElement>, change: { status: MainlandChoice } | { healthStatus: HealthChoice }) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      const saved = await adminSiteRequest<SavedStatus>(`${endpoint}/${site.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change),
      });
      setCurrent({ ...site, ...saved });
      if ("status" in change) setMainland(saved.manual ? saved.status : "AUTO");
      else setHealth(saved.manualHealthStatus ?? "AUTO");
      setFeedback({ text: "已保存", error: false });
      broadcastHealthChange();
    } catch (reason) {
      setFeedback({ text: (reason as Error).message, error: true });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const effectiveHealth = current.manualHealthStatus ?? current.autoHealthStatus;
  return <tr>
    <td>
      <a className="connection-name" href={`/sites/${site.slug}`} target="_blank" rel="noreferrer">{site.name}</a>
      <small className="connection-url" title={site.url}>{site.url}</small>
      {feedback && <small className={feedback.error ? "comment-error" : "comment-notice"} role={feedback.error ? "alert" : "status"}>{feedback.text}</small>}
    </td>
    <td>
      <span className="connection-caption">网站在线</span>
      <span data-state={effectiveHealth}>{current.manualHealthStatus ? healthLabels[effectiveHealth] : autoHealthLabel} · {current.manualHealthStatus ? "人工" : "自动"}</span>
      <form className="admin-site-list-edit" onSubmit={(event) => void save(event, { healthStatus: health })}>
        <select aria-label={`${site.name}的网站在线状态`} value={health} disabled={busy} onChange={(event) => setHealth(event.target.value as HealthChoice)}>
          <option value="AUTO">使用自动结果</option>
          <option value="UP">人工 · 在线</option>
          <option value="DOWN">人工 · 不可用</option>
        </select>
        <button className="comment-secondary" aria-label="保存在线状态" disabled={busy} type="submit">保存</button>
      </form>
    </td>
    <td>
      <span className="connection-caption">大陆直连</span>
      <span data-state={current.status}>{mainlandLabel} · {current.manual ? "人工" : "自动"}</span>
      <form className="admin-site-list-edit" onSubmit={(event) => void save(event, { status: mainland })}>
        <select aria-label={`${site.name}的大陆直连状态`} value={mainland} disabled={busy} onChange={(event) => setMainland(event.target.value as MainlandChoice)}>
          <option value="AUTO">使用自动结果</option>
          {mainlandAccessStatuses.map((value) => <option key={value} value={value}>人工 · {mainlandAccessLabels[value]}</option>)}
        </select>
        <button className="comment-secondary" aria-label="保存大陆直连状态" disabled={busy} type="submit">保存</button>
      </form>
    </td>
    <td>
      <span className="connection-caption">大陆访问耗时</span>
      <MainlandLatency {...current} />
    </td>
    <td>
      <details className="connection-details">
        <summary>探测详情</summary>
        <p>在线自动探测：{autoHealthLabel}{current.autoHealthCheckedAt && <> · <StatusTime value={current.autoHealthCheckedAt} /></>}</p>
        {current.manualHealthCheckedAt && <p>在线标注生效：<StatusTime value={current.manualHealthCheckedAt} /></p>}
        <p>大陆直连自动判定：{current.autoStatus ? mainlandAccessLabels[current.autoStatus] : pendingMainlandLabel}{current.autoCheckedAt && <> · <StatusTime value={current.autoCheckedAt} /></>}</p>
        {current.checkedAt && <p>直连状态生效：<StatusTime value={current.checkedAt} /></p>}
        {current.probeSummary && <p>{current.probeSummary.replace("本站自动探测（Cloudflare）", "本站自动探测")}{current.probeCheckedAt && <> · <StatusTime value={current.probeCheckedAt} /></>}</p>}
      </details>
    </td>
  </tr>;
}

export default function MainlandAccessPanel() {
  return <AdminSiteList<MainlandAccessEntry> endpoint={endpoint}
    headers={["网站名称", "网站在线", "大陆直连", "大陆访问耗时", "探测记录"]}
    renderRow={(site) => <StatusRow key={site.id} site={site} />} />;
}
