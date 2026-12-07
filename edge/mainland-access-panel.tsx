import { useRef, useState, type FormEvent } from "react";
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
  const pendingMainlandLabel = current.probeCheckedAt ? "待确认" : "未探测";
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

  return <li className="admin-site-list-row admin-connection-row">
    <div className="admin-site-list-resource">
      <a href={`/sites/${encodeURIComponent(site.slug)}`} target="_blank" rel="noreferrer">{site.name}</a>
      <small>{site.url}</small>
      {feedback && <small className={feedback.error ? "comment-error" : "comment-notice"} role={feedback.error ? "alert" : "status"}>{feedback.text}</small>}
    </div>
    <div className="admin-connection-options">
      <form className="admin-site-list-edit" onSubmit={(event) => void save(event, { status: mainland })}>
        <div className="admin-connection-label"><strong>大陆直连</strong><span data-status={current.status}>{mainlandLabel} · {current.manual ? "人工" : "自动"}</span></div>
        <select aria-label={`${site.name}的大陆直连状态`} value={mainland} disabled={busy} onChange={(event) => setMainland(event.target.value as MainlandChoice)}>
          <option value="AUTO">使用自动结果</option>
          {mainlandAccessStatuses.map((value) => <option key={value} value={value}>人工 · {mainlandAccessLabels[value]}</option>)}
        </select>
        <button className="comment-secondary" disabled={busy} type="submit">保存</button>
        <div className="admin-site-list-meta">
          {current.checkedAt && <span>生效时间 · <StatusTime value={current.checkedAt} /></span>}
          <span>官网自动判定：{current.autoStatus ? mainlandAccessLabels[current.autoStatus] : pendingMainlandLabel}{current.autoCheckedAt && <> · <StatusTime value={current.autoCheckedAt} /></>}</span>
          {current.probeSummary && <span>{current.probeSummary}{current.probeCheckedAt && <> · <StatusTime value={current.probeCheckedAt} /></>}</span>}
        </div>
      </form>
      <form className="admin-site-list-edit" onSubmit={(event) => void save(event, { healthStatus: health })}>
        <div className="admin-connection-label"><strong>网站在线</strong><span data-status={current.manualHealthStatus ?? current.autoHealthStatus}>{healthLabels[current.manualHealthStatus ?? current.autoHealthStatus]} · {current.manualHealthStatus ? "人工" : "自动"}</span></div>
        <select aria-label={`${site.name}的网站在线状态`} value={health} disabled={busy} onChange={(event) => setHealth(event.target.value as HealthChoice)}>
          <option value="AUTO">使用自动结果</option>
          <option value="UP">人工 · 在线</option>
          <option value="DOWN">人工 · 不可用</option>
        </select>
        <button className="comment-secondary" disabled={busy} type="submit">保存</button>
        <div className="admin-site-list-meta">
          {current.manualHealthCheckedAt && <span>生效时间 · <StatusTime value={current.manualHealthCheckedAt} /></span>}
          <span>自动探测：{healthLabels[current.autoHealthStatus]}{current.autoHealthCheckedAt && <> · <StatusTime value={current.autoHealthCheckedAt} /></>}</span>
        </div>
      </form>
    </div>
  </li>;
}

export default function MainlandAccessPanel() {
  return <AdminSiteList<MainlandAccessEntry> endpoint={endpoint}
    renderRow={(site) => <StatusRow key={site.id} site={site} />} />;
}
