export function AdminPagination({ label, page, hasNext, busy, goTo }: {
  label: string;
  page: number;
  hasNext: boolean;
  busy?: boolean;
  goTo: (page: number | "last") => void;
}) {
  if (page === 1 && !hasNext) return null;
  return <nav className="admin-site-list-pages" aria-label={label}>
    <button type="button" className="comment-secondary" disabled={busy || page === 1} onClick={() => goTo(1)}>第一页</button>
    <button type="button" className="comment-secondary" disabled={busy || page === 1} onClick={() => goTo(page - 1)}>上一页</button>
    <span aria-live="polite">第 {page} 页</span>
    <button type="button" className="comment-secondary" disabled={busy || !hasNext} onClick={() => goTo(page + 1)}>下一页</button>
    <button type="button" className="comment-secondary" disabled={busy || !hasNext} onClick={() => goTo("last")}>最后一页</button>
  </nav>;
}
