"use client";

import { useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ListFilter, RotateCcw, Search, Star } from "lucide-react";
import { pendingAccessLabel } from "@/lib/site-status";
import type { AdminSite } from "@/lib/types";
import { useColumnWidths } from "./admin-column-widths";
import { SiteBoard } from "./admin-sortables";
import { ResourceLogo } from "./resource-logo";
import { AdminPagination } from "./admin-pagination";

const health = { UP: "在线", DOWN: "离线", UNKNOWN: "未探测" };
const access = { ACCESSIBLE: "可直连", PARTIAL: "部分直连", INACCESSIBLE: "不可直连", UNTESTED: "未测试" };
const columns = { name: "网站名称", featured: "推荐", health: "在线状态", access: "大陆直连", checked: "最近探测" };
type Sort = keyof typeof columns;
const empty = { query: "", category: "", published: "", featured: "", health: "", access: "" };
const collator = new Intl.Collator("zh-CN", { numeric: true });
const clock = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function timestamp(value: string | null) {
  return value ? Date.parse(value.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, "$1T$2Z")) || 0 : 0;
}
function compare(a: AdminSite, b: AdminSite, key: Sort | "") {
  switch (key) {
    case "name":
      return collator.compare(a.nameZh, b.nameZh);
    case "featured":
      return Number(a.featured) - Number(b.featured);
    case "health":
      return Object.keys(health).indexOf(a.healthStatus) - Object.keys(health).indexOf(b.healthStatus);
    case "access":
      return (
        Object.keys(access).indexOf(a.mainlandAccessStatus) - Object.keys(access).indexOf(b.mainlandAccessStatus)
      );
    case "checked":
      return timestamp(a.healthCheckedAt) - timestamp(b.healthCheckedAt);
    default:
      return 0;
  }
}

function domain(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

type Props = ComponentProps<typeof SiteBoard> & { ordering: boolean };
export function AdminSiteTable({ ordering, ...board }: Props) {
  const { sites, categories, checkingIds, onCheck, onDelete, onRestore, onEdit } = board;
  const [filters, setFilters] = useState(empty);
  const [expanded, setExpanded] = useState(false);
  const [trash, setTrash] = useState(false);
  const [sort, setSort] = useState("");
  const [size, setSize] = useState(20);
  const [requested, setRequested] = useState(1);
  const scroll = useRef<HTMLDivElement>(null);
  const widths = useColumnWidths(scroll);
  const offset = useRef({ left: 0, top: 0 });
  useLayoutEffect(() => {
    if (!ordering) scroll.current?.scrollTo(offset.current.left, offset.current.top);
  }, [ordering]);
  const [key, direction] = sort.split(":") as [Sort | "", string];
  const removed = sites.filter((s) => s.deletedAt).length;
  const matches = useMemo(() => {
    const words = filters.query.trim().toLowerCase().split(/\s+/);
    return sites
      .filter((s) => {
        if (
          Boolean(s.deletedAt) !== trash ||
          (filters.category && !s.categories.some((c) => String(c.id) === filters.category)) ||
          (filters.published && String(s.published) !== filters.published) ||
          (filters.featured && String(s.featured) !== filters.featured) ||
          (filters.health && s.healthStatus !== filters.health) ||
          (filters.access && s.mainlandAccessStatus !== filters.access)
        )
          return false;
        const text = [s.nameZh, s.nameOriginal, s.url, s.slug].join(" ").toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .sort(
        (a, b) =>
          compare(a, b, key) * (direction === "desc" ? -1 : 1) ||
          timestamp(b.createdAt) - timestamp(a.createdAt) ||
          b.id - a.id,
      );
  }, [sites, filters, trash, key, direction]);
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.min(requested, pages);
  const rows = matches.slice((page - 1) * size, page * size);
  function goTo(next: number | "last" = 1) {
    setRequested(next === "last" ? pages : next);
    scroll.current?.scrollTo(0, 0);
    if (
      scroll.current &&
      window.matchMedia("(max-width: 760px)").matches &&
      scroll.current.getBoundingClientRect().top < 0
    )
      scroll.current.scrollIntoView();
  }
  function change(field: keyof typeof empty, value: string) {
    setFilters({ ...filters, [field]: value });
    goTo();
  }
  function select(field: keyof typeof empty, label: string, options: [string, string][]) {
    return (
      <select aria-label={label} value={filters[field]} onChange={(e) => change(field, e.target.value)}>
        <option value="">{label}</option>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    );
  }
  function heading(field: Sort) {
    const active = field === key;
    const Icon = !active ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;
    const first = field === "checked" || field === "featured" ? "desc" : "asc";
    const next = !active ? first : direction === first ? (first === "asc" ? "desc" : "asc") : "";
    return (
      <th aria-sort={!active ? "none" : direction === "asc" ? "ascending" : "descending"}>
        <button
          onClick={() => {
            setSort(next ? field + ":" + next : "");
            goTo();
          }}
        >
          {columns[field]}
          <Icon size={13} />
        </button>
        {widths.handle(field)}
      </th>
    );
  }
  return (
    <>
      {ordering && <SiteBoard {...board} />}
      <section className="site-ledger" hidden={ordering} aria-label="网站列表">
        <div className="ledger-tabs">
          {[false, true].map((t) => (
            <button
              key={String(t)}
              aria-pressed={trash === t}
              onClick={() => {
                if (t !== trash) {
                  setTrash(t);
                  setFilters(empty);
                  goTo();
                }
              }}
            >
              {t ? "回收站" : "全部网站"} <b>{t ? removed : sites.length - removed}</b>
            </button>
          ))}
          {widths.changed && (
            <button className="ledger-reset" onClick={widths.reset}>
              恢复默认列宽
            </button>
          )}
        </div>
        <div className="ledger-tools">
          <label>
            <Search size={16} />
            <input
              type="search"
              aria-label="搜索网站"
              placeholder="搜索名称、网址或 Slug"
              value={filters.query}
              onChange={(e) => change("query", e.target.value)}
            />
          </label>
          <button className="ledger-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            <ListFilter size={16} />
            筛选{Object.entries(filters).some(([k, v]) => k !== "query" && v) ? " •" : ""}
          </button>
          <div className="ledger-selects" data-open={expanded}>
            {select(
              "category",
              "全部分类",
              categories.map((c) => [String(c.id), c.name]),
            )}
            {select("published", "发布状态", [
              ["true", "已发布"],
              ["false", "未发布"],
            ])}
            {select("featured", "编辑推荐", [
              ["true", "推荐"],
              ["false", "普通"],
            ])}
            {select("health", "在线状态", Object.entries(health))}
            {select("access", "大陆直连", Object.entries(access))}
            <select
              className="ledger-mobile-sort"
              aria-label="排序方式"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                goTo();
              }}
            >
              <option value="">最近收录</option>
              {Object.entries(columns).flatMap(([k, v]) =>
                ["asc", "desc"].map((d) => (
                  <option key={k + d} value={k + ":" + d}>
                    {v} {d === "asc" ? "↑" : "↓"}
                  </option>
                )),
              )}
            </select>
            <button
              onClick={() => {
                setFilters(empty);
                setSort("");
                goTo();
              }}
            >
              <RotateCcw size={14} />
              重置
            </button>
          </div>
        </div>
        <div
          className="ledger-scroll"
          ref={scroll}
          onScroll={(e) => {
            if (ordering) return;
            offset.current = { left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
            if ("hidePopover" in HTMLElement.prototype)
              e.currentTarget.querySelectorAll<HTMLElement>(":popover-open").forEach((el) => el.hidePopover());
          }}
        >
          <table style={{ width: widths.total }}>
            {widths.group}
            <thead>
              <tr>
                {heading("name")}
                <th>所属分类{widths.handle("category")}</th>
                <th>发布状态{widths.handle("published")}</th>
                {heading("featured")}
                {heading("health")}
                {heading("access")}
                {heading("checked")}
                <th>操作{widths.handle("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const busy = checkingIds.includes(s.id);
                const names = s.categories.map((c) => c.name).join("、");
                const menu = "site-actions-" + s.id;
                return (
                  <tr key={s.id}>
                    <td>
                      <a
                        className="ledger-name"
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={s.nameZh + " · " + s.url}
                      >
                        <ResourceLogo className="ledger-logo" name={s.nameZh} path={s.logoPath} />
                        <div>
                          <strong>{s.nameZh}</strong>
                          <small>{domain(s.url)}</small>
                        </div>
                      </a>
                    </td>
                    <td title={names}>
                      {s.category.name}
                      {s.categories.length > 1 && (
                        <details className="ledger-extra">
                          <summary aria-label={names}>+{s.categories.length - 1}</summary>
                          <small>{names}</small>
                        </details>
                      )}
                    </td>
                    <td>
                      <span data-state={s.published ? "yes" : "no"}>{s.published ? "已发布" : "未发布"}</span>
                    </td>
                    <td>
                      {s.featured ? (
                        <span className="ledger-star">
                          <Star size={13} fill="currentColor" />
                          推荐
                        </span>
                      ) : (
                        <span className="ledger-normal">—</span>
                      )}
                    </td>
                    <td title={"连续失败 " + s.healthConsecutiveFailures + " 次"}>
                      <span data-state={s.healthStatus}>{s.healthStatus === "UNKNOWN" && s.healthCheckedAt ? "待复测" : health[s.healthStatus]}</span>
                    </td>
                    <td>
                      <span data-state={s.mainlandAccessStatus}>{pendingAccessLabel(s.mainlandPending) ?? access[s.mainlandAccessStatus]}</span>
                    </td>
                    <td className="ledger-time">
                      {s.healthCheckedAt ? clock.format(timestamp(s.healthCheckedAt)) : "—"}
                    </td>
                    <td>
                      <div className="ledger-actions">
                        {trash ? (
                          <>
                            <button onClick={() => onRestore(s)}>恢复</button>
                            <button className="ledger-danger" onClick={() => onDelete(s, true)}>
                              永久删除
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => onEdit(s)}>编辑</button>
                            <button disabled={busy} onClick={() => onCheck(s)}>
                              {busy ? "探测中" : "探测"}
                            </button>
                            <button
                              popoverTarget={menu}
                              onClick={(e) => {
                                const box = e.currentTarget.getBoundingClientRect();
                                const el = document.getElementById(menu)!;
                                el.style.right = window.innerWidth - box.right + "px";
                                el.style.top =
                                  (box.bottom + 150 > window.innerHeight ? box.top - 148 : box.bottom + 2) + "px";
                              }}
                            >
                              更多
                            </button>
                            <div
                              id={menu}
                              popover="auto"
                              className="ledger-menu"
                              onClick={(e) => e.currentTarget.hidePopover()}
                            >
                              {s.published && s.category.enabled && (
                                <a target="_blank" rel="noopener noreferrer" href={"/sites/" + s.slug}>
                                  查看详情
                                </a>
                              )}
                              <a target="_blank" rel="noopener noreferrer" href={s.url}>
                                访问官网
                              </a>
                              <button className="ledger-danger" onClick={() => onDelete(s)}>
                                移入回收站
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p>没有符合条件的网站</p>}
        </div>
        <footer>
          <span aria-live="polite">
            共 {matches.length} 条 · {page} / {pages} 页
          </span>
          <select
            aria-label="每页条数"
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              goTo();
            }}
          >
            {[20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} 条 / 页
              </option>
            ))}
          </select>
          <AdminPagination label="网站分页" page={page} hasNext={page < pages} goTo={goTo} />
        </footer>
      </section>
    </>
  );
}
