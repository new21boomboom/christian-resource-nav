import { useEffect, useRef, useState, type FormEvent } from "react";
import { StatusTime } from "@/components/health-indicator";
import { broadcastHealthChange } from "@/lib/health-refresh";
import { mainlandAccessLabels } from "@/lib/site-status";
import { mainlandAccessStatuses, type MainlandAccessEntry, type MainlandAccessStatus } from "@/lib/types";

const endpoint = "/api/admin/mainland-access";
type Page = { items: MainlandAccessEntry[]; nextAfter: number | null };
type SavedStatus = Pick<MainlandAccessEntry, "id" | "status" | "checkedAt">;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) throw new Error(body?.error?.message || "请求失败，请重试");
  return body.data;
}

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
      const saved = await request<SavedStatus>(`${endpoint}/${site.id}`, {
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

  return <li className="mainland-admin-row">
    <div className="mainland-admin-resource">
      <a href={`/sites/${encodeURIComponent(site.slug)}`} target="_blank" rel="noreferrer">{site.name}</a>
      <small>{site.url}</small>
    </div>
    <form className="mainland-admin-edit" onSubmit={save}>
      <select aria-label={`${site.name}的大陆直连状态`} value={status} disabled={busy} onChange={(event) => {
        setStatus(event.target.value as MainlandAccessStatus);
        setFeedback(undefined);
      }}>
        {mainlandAccessStatuses.map((value) => <option key={value} value={value}>{mainlandAccessLabels[value]}</option>)}
      </select>
      <button className="comment-secondary" disabled={busy || (status === "UNTESTED" && status === current.status)} type="submit">
        {busy ? "保存中…" : status === current.status && status !== "UNTESTED" ? "重新确认" : "保存"}
      </button>
      <div className="mainland-admin-meta">
        <span>{current.checkedAt ? <>确认时间：<StatusTime value={current.checkedAt} /></> : "没有确认时间"}</span>
        {feedback && <span className={feedback.error ? "comment-error" : "comment-notice"} role={feedback.error ? "alert" : "status"}>{feedback.text}</span>}
      </div>
    </form>
  </li>;
}

function Results({ query, after, previous, next }: {
  query: string;
  after: number;
  previous?: () => void;
  next: (cursor: number) => void;
}) {
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (after) params.set("after", String(after));
    void request<Page>(`${endpoint}?${params}`, { signal: controller.signal }).then(
      (result) => { if (!controller.signal.aborted) setPage(result); },
      (reason: Error) => { if (!controller.signal.aborted) setError(reason.message); },
    );
    return () => controller.abort();
  }, [query, after, attempt]);

  if (error) return <div className="mainland-admin-pages">
    <p className="comment-error" role="alert">{error}</p>
    <button type="button" className="comment-secondary" onClick={() => { setError(""); setAttempt((i) => i + 1); }}>重试</button>
  </div>;
  if (!page) return <p role="status">正在读取网站…</p>;
  return <>
    {page.items.length ? <ul className="mainland-admin-list">{page.items.map((site) => <StatusRow key={site.id} site={site} />)}</ul> :
      <p role="status">没有找到符合条件的网站。</p>}
    {(previous || page.nextAfter !== null) && <div className="mainland-admin-pages" aria-label="网站列表分页">
      <button type="button" className="comment-secondary" disabled={!previous} onClick={previous}>上一页</button>
      <button type="button" className="comment-secondary" disabled={page.nextAfter === null} onClick={() => {
        if (page.nextAfter !== null) next(page.nextAfter);
      }}>下一页</button>
    </div>}
  </>;
}

export default function MainlandAccessPanel() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [cursors, setCursors] = useState([0]);
  const after = cursors.at(-1) ?? 0;

  function applySearch(value: string) {
    setQuery(value.trim());
    setCursors([0]);
  }

  return <section className="admin-panel mainland-admin" aria-labelledby="mainland-admin-title">
    <h2 id="mainland-admin-title">大陆直连</h2>
    <p>请根据中国大陆网络的实际访问结果填写。保存会更新首页卡片和详情页，不会触发在线探测。</p>
    <form className="mainland-admin-search" role="search" onSubmit={(event) => { event.preventDefault(); applySearch(search); }}>
      <input type="search" aria-label="按网站名称或网址搜索" placeholder="按网站名称或网址搜索" value={search} maxLength={120} onChange={(event) => setSearch(event.target.value)} />
      <button className="comment-secondary" type="submit">搜索</button>
      {(search || query) && <button className="comment-secondary" type="button" onClick={() => { setSearch(""); applySearch(""); }}>清除</button>}
    </form>
    <Results key={`${query}:${after}`} query={query} after={after}
      previous={cursors.length > 1 ? () => setCursors((values) => values.slice(0, -1)) : undefined}
      next={(cursor) => setCursors((values) => [...values, cursor])} />
  </section>;
}
