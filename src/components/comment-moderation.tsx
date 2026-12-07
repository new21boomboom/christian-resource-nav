"use client";

import { useEffect, useRef, useState } from "react";
import { AdminPagination } from "@/components/admin-pagination";
import { StatusTime } from "@/components/health-indicator";
import { commentApi } from "@/lib/comment-client";
import { commentStatuses, type CommentPage, type CommentStatus, type ReviewAction, type ReviewComment } from "@/lib/comment-types";

const labels: Record<CommentStatus, string> = { PENDING: "待审核", APPROVED: "已公开", REJECTED: "已拒绝" };

export function CommentModeration() {
  const [status, setStatus] = useState<CommentStatus>("PENDING");
  return (
    <section className="comment-moderation" aria-label="管理资源留言">
      <div className="comment-review-tabs" role="group" aria-label="审核状态">
        {commentStatuses.map((item) => <button className="comment-secondary" type="button" key={item} aria-pressed={status === item} onClick={() => setStatus(item)}>{labels[item]}</button>)}
      </div>
      <ReviewList key={status} status={status} />
    </section>
  );
}

type ReviewPage = CommentPage<ReviewComment> & { page: number };

function ReviewList({ status }: { status: CommentStatus }) {
  const endpoint = `/api/admin/comments?status=${status}`;
  const [page, setPage] = useState<ReviewPage | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    void commentApi<ReviewPage>(endpoint, { signal: controller.signal }).then(
      setPage, (reason) => { if (!controller.signal.aborted) setError(reason.message); },
    );
    return () => controller.abort();
  }, [endpoint]);

  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "操作失败");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  async function load(target: number | "last" = 1) {
    const data = await commentApi<ReviewPage>(`${endpoint}&page=${target}`);
    if (!data.items.length && data.page > 1) {
      setPage(await commentApi<ReviewPage>(`${endpoint}&page=last`));
    } else {
      setPage(data);
    }
  }

  async function review(id: number, action: ReviewAction) {
    await commentApi(`/api/admin/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setPage((current) => current && ({ ...current, items: current.items.filter((item) => item.id !== id) }));
    setNotice(action === "approve" ? "留言已公开" : status === "APPROVED" ? "留言已撤下" : "留言已拒绝");
    await load(page?.page);
  }

  return <>
    {notice && <p className="comment-notice" role="status">{notice}</p>}
    {error && <p className="comment-error" role="alert">{error} <button className="comment-secondary" type="button" disabled={busy} onClick={() => void run(() => load())}>刷新列表</button></p>}
    {!page && !error && <p role="status">正在加载留言…</p>}
    {page && !page.items.length && !page.nextCursor && <p className="comment-empty">暂无{labels[status]}留言。</p>}
    {page?.items.length ? <ul className="comment-list comment-review-list">
      {page.items.map((item) => <li key={item.id}>
        <div className="comment-byline">
          <strong>{item.name}</strong><StatusTime value={item.createdAt} />
          <a href={`/sites/${encodeURIComponent(item.site.slug)}`} target="_blank" rel="noopener noreferrer">{item.site.name}</a>
        </div>
        <p className="comment-text">{item.body}</p>
        {status !== "REJECTED" && <div className="comment-review-actions">
          {status === "PENDING" && <button type="button" className="primary-button" disabled={busy} onClick={() => void run(() => review(item.id, "approve"))}>通过</button>}
          <button type="button" className="comment-secondary" disabled={busy} onClick={() => void run(() => review(item.id, "reject"))}>{status === "APPROVED" ? "撤下" : "拒绝"}</button>
        </div>}
      </li>)}
    </ul> : null}
    {page && <AdminPagination label="留言审核分页" page={page.page} hasNext={page.nextCursor !== null} busy={busy}
      goTo={(target) => void run(() => load(target))} />}
  </>;
}
