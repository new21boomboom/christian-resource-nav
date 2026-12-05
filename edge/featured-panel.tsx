import { useRef, useState } from "react";
import { broadcastHealthChange } from "@/lib/health-refresh";
import type { FeaturedEntry } from "@/lib/types";
import { AdminSiteList, adminSiteRequest } from "./admin-site-list";

const endpoint = "/api/admin/featured";

function FeaturedRow({ site }: { site: FeaturedEntry }) {
  const [featured, setFeatured] = useState(site.featured);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const pending = useRef(false);

  async function toggleFeatured() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      const saved = await adminSiteRequest<Pick<FeaturedEntry, "id" | "featured">>(`${endpoint}/${site.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !featured }),
      });
      setFeatured(saved.featured);
      setFeedback({ text: saved.featured ? "已设为推荐" : "已取消推荐", error: false });
      broadcastHealthChange();
    } catch (reason) {
      setFeedback({ text: reason instanceof Error ? reason.message : "保存失败，请重试", error: true });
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
    <div className="admin-site-list-edit">
      <span className="admin-featured-state">{featured ? "已推荐" : "未推荐"}</span>
      <button className="comment-secondary" type="button" disabled={busy}
        aria-label={`${featured ? "取消推荐" : "设为推荐"}：${site.name}`} onClick={() => void toggleFeatured()}>
        {busy ? "保存中…" : featured ? "取消推荐" : "设为推荐"}
      </button>
      {feedback && <div className="admin-site-list-meta">
        <span className={feedback.error ? "comment-error" : "comment-notice"} role={feedback.error ? "alert" : "status"}>{feedback.text}</span>
      </div>}
    </div>
  </li>;
}

export default function FeaturedPanel() {
  return <AdminSiteList<FeaturedEntry> endpoint={endpoint} title="编辑推荐" titleId="featured-admin-title"
    description="推荐资源会在首页卡片显示「推荐」角标，并在默认排序中靠前。只管理已公开的资源。"
    renderRow={(site) => <FeaturedRow key={site.id} site={site} />} />;
}
