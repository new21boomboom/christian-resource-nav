import { useEffect, useState, type ReactNode } from "react";

type Page<T> = { items: T[]; nextAfter: number | null };
type ListProps<T> = {
  endpoint: string;
  title: string;
  titleId: string;
  description: string;
  renderRow: (site: T) => ReactNode;
};

export async function adminSiteRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) throw new Error(body?.error?.message || "请求失败，请重试");
  return body.data;
}

function Results<T>({ endpoint, query, after, previous, next, renderRow }: {
  endpoint: string;
  renderRow: ListProps<T>["renderRow"];
  query: string;
  after: number;
  previous?: () => void;
  next: (cursor: number) => void;
}) {
  const [page, setPage] = useState<Page<T>>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (after) params.set("after", String(after));
    void adminSiteRequest<Page<T>>(`${endpoint}?${params}`, { signal: controller.signal }).then(
      (result) => { if (!controller.signal.aborted) setPage(result); },
      (reason: Error) => { if (!controller.signal.aborted) setError(reason.message); },
    );
    return () => controller.abort();
  }, [endpoint, query, after, attempt]);

  if (error) return <div className="admin-site-list-pages">
    <p className="comment-error" role="alert">{error}</p>
    <button type="button" className="comment-secondary" onClick={() => { setError(""); setAttempt((i) => i + 1); }}>重试</button>
  </div>;
  if (!page) return <p role="status">正在读取网站…</p>;
  return <>
    {page.items.length ? <ul className="admin-site-list-items">{page.items.map(renderRow)}</ul> :
      <p role="status">没有找到符合条件的网站。</p>}
    {(previous || page.nextAfter !== null) && <div className="admin-site-list-pages" aria-label="网站列表分页">
      <button type="button" className="comment-secondary" disabled={!previous} onClick={previous}>上一页</button>
      <button type="button" className="comment-secondary" disabled={page.nextAfter === null} onClick={() => {
        if (page.nextAfter !== null) next(page.nextAfter);
      }}>下一页</button>
    </div>}
  </>;
}

export function AdminSiteList<T>({ endpoint, title, titleId, description, renderRow }: ListProps<T>) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [cursors, setCursors] = useState([0]);
  const after = cursors.at(-1) ?? 0;

  function applySearch(value: string) {
    setQuery(value.trim());
    setCursors([0]);
  }

  return <section className="admin-panel admin-site-list" aria-labelledby={titleId}>
    <h2 id={titleId}>{title}</h2>
    <p>{description}</p>
    <form className="admin-site-list-search" role="search" onSubmit={(event) => { event.preventDefault(); applySearch(search); }}>
      <input type="search" aria-label="按网站名称或网址搜索" placeholder="按网站名称或网址搜索" value={search} maxLength={120} onChange={(event) => setSearch(event.target.value)} />
      <button className="comment-secondary" type="submit">搜索</button>
      {(search || query) && <button className="comment-secondary" type="button" onClick={() => { setSearch(""); applySearch(""); }}>清除</button>}
    </form>
    <Results endpoint={endpoint} renderRow={renderRow} key={`${query}:${after}`} query={query} after={after}
      previous={cursors.length > 1 ? () => setCursors((values) => values.slice(0, -1)) : undefined}
      next={(cursor) => setCursors((values) => [...values, cursor])} />
  </section>;
}
