import { useEffect, useState, type ReactNode } from "react";

import { AdminPagination } from "@/components/admin-pagination";

type Page<T> = { items: T[]; nextAfter: number | null; page: number };
type ListProps<T> = {
  endpoint: string;
  renderRow: (site: T) => ReactNode;
  headers?: readonly string[];
};

export async function adminSiteRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) throw new Error(body?.error?.message || "请求失败，请重试");
  return body.data;
}

function Results<T>({ endpoint, query, requestedPage, goTo, renderRow, headers }: {
  endpoint: string;
  renderRow: ListProps<T>["renderRow"];
  headers?: ListProps<T>["headers"];
  query: string;
  requestedPage: number | "last";
  goTo: (page: number | "last") => void;
}) {
  const [page, setPage] = useState<Page<T>>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    params.set("page", String(requestedPage));
    void adminSiteRequest<Page<T>>(`${endpoint}?${params}`, { signal: controller.signal }).then(
      (result) => { if (!controller.signal.aborted) setPage(result); },
      (reason: Error) => { if (!controller.signal.aborted) setError(reason.message); },
    );
    return () => controller.abort();
  }, [endpoint, query, requestedPage, attempt]);

  if (error) return <div className="admin-site-list-pages">
    <p className="comment-error" role="alert">{error}</p>
    <button type="button" className="comment-secondary" onClick={() => { setError(""); setAttempt((i) => i + 1); }}>重试</button>
  </div>;
  if (!page) return <p role="status">正在读取网站…</p>;
  return <>
    {page.items.length ? (headers ? <div className="ledger-scroll">
      <table aria-label="网站连接状态">
        <thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{page.items.map(renderRow)}</tbody>
      </table>
    </div> : <ul className="admin-site-list-items">{page.items.map(renderRow)}</ul>) :
      <p role="status">没有找到符合条件的网站。</p>}
    <AdminPagination label="网站列表分页" page={page.page} hasNext={page.nextAfter !== null} goTo={goTo} />
  </>;
}

export function AdminSiteList<T>({ endpoint, renderRow, headers }: ListProps<T>) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState<number | "last">(1);

  function applySearch(value: string) {
    setQuery(value.trim());
    setRequestedPage(1);
  }

  return <div className={headers ? "admin-site-list site-ledger connection-ledger" : "admin-site-list"}>
    <form className="admin-site-list-search" role="search" onSubmit={(event) => { event.preventDefault(); applySearch(search); }}>
      <input type="search" aria-label="按网站名称或网址搜索" placeholder="按网站名称或网址搜索" value={search} maxLength={120} onChange={(event) => setSearch(event.target.value)} />
      <button className="comment-secondary" type="submit">搜索</button>
      {(search || query) && <button className="comment-secondary" type="button" onClick={() => { setSearch(""); applySearch(""); }}>清除</button>}
    </form>
    <Results endpoint={endpoint} renderRow={renderRow} headers={headers} key={`${query}:${requestedPage}`} query={query}
      requestedPage={requestedPage} goTo={setRequestedPage} />
  </div>;
}
