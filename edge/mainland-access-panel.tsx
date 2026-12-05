import { useRef, useState, type FormEvent } from "react";
import { StatusTime } from "@/components/health-indicator";
import { broadcastHealthChange } from "@/lib/health-refresh";
import { mainlandAccessLabels } from "@/lib/site-status";
import { mainlandAccessStatuses, type MainlandAccessEntry, type MainlandAccessStatus } from "@/lib/types";

import { AdminSiteList, adminSiteRequest } from "./admin-site-list";

const endpoint = "/api/admin/mainland-access";
type SavedStatus = Pick<MainlandAccessEntry, "id" | "status" | "checkedAt">;

function StatusRow({ site }: { site: MainlandAccessEntry }) {
  const [current, setCurrent] = useState(site);
  const [status, setStatus] = useState(site.status);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const pending = useRef(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || (status === "UNTESTED" && status === current.status)) return;
    pending.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      const saved = await adminSiteRequest<SavedStatus>(`${endpoint}/${site.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      setCurrent({ ...site, ...saved });
      setStatus(saved.status);
      setFeedback({ text: "已保存", error: false });
      broadcastHealthChange();
    } catch (reason) {
      setFeedback({ text: (reason as Error).message, error: true });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <li className="admin-site-list-row">
    <div className="admin-site-list-resource">
      <a href={`/sites/${encodeURIComponent(site.slug)}`} target="_blank" rel="noreferrer">{site.name}</a>
      <small>{site.url}</small>
    </div>
    <form className="admin-site-list-edit" onSubmit={save}>
      <select aria-label={`${site.name}的大陆直连状态`} value={status} disabled={busy} onChange={(event) => {
        setStatus(event.target.value as MainlandAccessStatus);
        setFeedback(undefined);
      }}>
        {mainlandAccessStatuses.map((value) => <option key={value} value={value}>{mainlandAccessLabels[value]}</option>)}
      </select>
      <button className="comment-secondary" disabled={busy || (status === "UNTESTED" && status === current.status)} type="submit">
        {busy ? "保存中…" : status === current.status && status !== "UNTESTED" ? "重新确认" : "保存"}
      </button>
      <div className="admin-site-list-meta">
        <span>{current.checkedAt ? <>确认时间：<StatusTime value={current.checkedAt} /></> : "没有确认时间"}</span>
        {feedback && <span className={feedback.error ? "comment-error" : "comment-notice"} role={feedback.error ? "alert" : "status"}>{feedback.text}</span>}
      </div>
    </form>
  </li>;
}

export default function MainlandAccessPanel() {
  return <AdminSiteList<MainlandAccessEntry> endpoint={endpoint} title="大陆直连" titleId="mainland-admin-title"
    description="请根据中国大陆网络的实际访问结果填写。保存会更新首页卡片和详情页，不会触发在线探测。"
    renderRow={(site) => <StatusRow key={site.id} site={site} />} />;
}
