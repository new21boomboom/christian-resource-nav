"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  ChartNoAxesCombined, DatabaseBackup, Download, ExternalLink, FolderTree, House, LayoutDashboard,
  LogOut, MessageSquare, Plus, Save, Settings, Tags, Upload, Wifi,
} from "lucide-react";
import { SearchModelSettings } from "./search-model-settings";
import { BrandMark } from "@/components/brand-mark";
import { MainlandLatency } from "./mainland-latency";
import { ResourceLogo } from "@/components/resource-logo";
import { CategoryIcon } from "@/components/category-icon";
import { AdminSiteTable } from "./admin-site-table";
import { SortableAdminList } from "@/components/admin-sortables";
import { broadcastHealthChange } from "@/lib/health-refresh";
import type { AdminSite, AvailabilityCheck, Category, MainlandTiming, SiteSettings, Tag, TagGroup } from "@/lib/types";

const CommentModeration = dynamic(() => import("@/components/comment-moderation").then((module) => module.CommentModeration));
const SiteFormModal = dynamic(() => import("@/components/site-form-modal").then((module) => module.SiteFormModal));
const MainlandAccessPanel = dynamic(() => import("../../edge/mainland-access-panel").then((module) => module.default));
const SearchPanel = dynamic(() => import("../../edge/search-panel").then(module => module.default));
const AnalyticsPanel = dynamic(() => import("../../edge/analytics-panel").then((module) => module.default));

interface DashboardData {
  home?: { manual: boolean; total: number };
  settings: SiteSettings;
  categories: Category[];
  tagGroups: TagGroup[];
  sites: AdminSite[];
}

type Tab = "sites" | "categories" | "tags" | "settings" | "backup" | "moderation" | "connectivity" | "analytics";

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const body = await response.json();
  if (!response.ok || !body.ok) throw new Error(body.error?.message || "操作失败");
  return body.data;
}

export function AdminConsole({ initialDashboard, cloudflare, archiveBackup = false, analytics = false, probeSource, runtimeLabel }: { initialDashboard: DashboardData; cloudflare: boolean; archiveBackup?: boolean; analytics?: boolean; probeSource?: string; runtimeLabel?: string }) {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData>(initialDashboard);
  const [tab, setTab] = useState<Tab>(analytics ? "analytics" : "sites");
  const [showCrawlers, setShowCrawlers] = useState(false);
  const [reviewType, setReviewType] = useState<"comments" | "suggestions">("comments");
  const [ordering, setOrdering] = useState(false);
  const [editingSite, setEditingSite] = useState<AdminSite | null | undefined>(undefined);
  const [checkingIds, setCheckingIds] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const probeOrigin = probeSource ?? (cloudflare ? "Cloudflare 网络" : "当前电脑网络");

  async function load() {
    setError("");
    try {
      setDashboard(await api<DashboardData>("/api/admin/dashboard"));
    } catch (reason) {
      const response = await fetch("/api/admin/auth/status").then((item) => item.json()).catch(() => null);
      if (response?.data && !response.data.initialized) router.replace("/admin/setup");
      else if (response?.data && !response.data.authenticated) router.replace("/admin/login");
      else setError(reason instanceof Error ? reason.message : "无法打开后台");
    }
  }

  async function mutate<T>(url: string, method: string, data?: unknown) {
    setError("");
    try {
      const result = await api<T>(url, {
        method,
        ...(data !== undefined ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {}),
      });
      return result;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "操作失败");
      throw reason;
    }
  }

  async function logout() {
    await mutate("/api/admin/auth/logout", "POST");
    router.replace("/admin/login");
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    ...(analytics ? [{ id: "analytics" as const, label: "访问统计", icon: <ChartNoAxesCombined /> }] : []),
    { id: "sites", label: "网站管理", icon: <LayoutDashboard /> },
    { id: "connectivity", label: "连接状态", icon: <Wifi /> },
    { id: "categories", label: "分类排序", icon: <FolderTree /> },
    { id: "tags", label: "标签管理", icon: <Tags /> },
    { id: "moderation", label: "内容审核", icon: <MessageSquare /> },
    { id: "settings", label: "网站设置", icon: <Settings /> },
    { id: "backup", label: "备份迁移", icon: <DatabaseBackup /> },
  ];

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <BrandMark name={dashboard.settings.siteName} compact />
        <nav>{tabs.map((item) => <button type="button" key={item.id} aria-label={item.label} aria-current={tab === item.id ? "page" : undefined} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.icon}<span>{item.label}</span></button>)}</nav>
        <div className="admin-side-footer"><a href="/" target="_blank"><ExternalLink />查看前台</a><button type="button" aria-label="退出登录" onClick={() => void logout()}><LogOut />退出登录</button></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><span>{runtimeLabel ?? (cloudflare ? "CLOUDFLARE ADMIN" : "LOCAL ADMIN")}</span><h1>{tabs.find((item) => item.id === tab)?.label}{tab === "sites" && <small className="ledger-count">{dashboard.sites.filter(s=>!s.deletedAt).length}</small>}</h1></div>{tab === "sites" && <div className="ledger-top"><button className="ledger-order" onClick={()=>setOrdering(!ordering)}>{ordering?"返回列表":"排序管理"}</button><button className="primary-button" type="button" onClick={() => setEditingSite(null)}><Plus />新增网站</button></div>}</header>
        {error && <div className="admin-alert error"><span role="alert">{error}</span><button type="button" aria-label="关闭错误提示" onClick={() => setError("")}>×</button></div>}
        {notice && <div className="admin-alert success"><span role="status">{notice}</span><button type="button" aria-label="关闭操作提示" onClick={() => setNotice("")}>×</button></div>}

        {tab === "moderation" && <>
          <div className="admin-section-switch" role="group" aria-label="审核内容类型">
            <button type="button" className="comment-secondary" aria-pressed={reviewType === "comments"} onClick={() => setReviewType("comments")}>留言审核</button>
            <button type="button" className="comment-secondary" aria-pressed={reviewType === "suggestions"} onClick={() => setReviewType("suggestions")}>投稿审核</button>
          </div>
          <CommentModeration key={reviewType} suggestions={reviewType === "suggestions"} />
        </>}
        {tab === "connectivity" && <MainlandAccessPanel />}
        {analytics && tab === "analytics" && <>
          <div className="admin-section-switch" role="group" aria-label="统计类型">
            <button type="button" className="comment-secondary" aria-pressed={!showCrawlers} onClick={() => setShowCrawlers(false)}>访问概览</button>
            <button type="button" className="comment-secondary" aria-pressed={showCrawlers} onClick={() => setShowCrawlers(true)}>搜索引擎与 AI</button>
          </div>
          {showCrawlers ? <SearchPanel /> : <AnalyticsPanel />}
        </>}
        {tab === "sites" && <p className="admin-probe-note">已发布的网站每 24 小时自动探测一次，从{probeOrigin}发出请求，收到 HTTP 响应即视为可用。</p>}
        {tab === "sites" && <AdminSiteTable ordering={ordering}
          categories={dashboard.categories}
          sites={dashboard.sites}
          checkingIds={checkingIds}
          onChange={async (groups, movedSites) => {
            setNotice("");
            await mutate("/api/admin/sites/reorder", "POST", { groups });
            const changes = new Map(movedSites.map((site) => [site.id, site]));
            setDashboard((current) => ({ ...current, sites: current.sites.map((site) => {
              const changed = changes.get(site.id);
              if (!changed) return site;
              const { category, categories, position } = changed;
              return { ...site, category, categories, position };
            }) }));
            setNotice("网站顺序已保存");
          }}
          onEdit={setEditingSite}
          onCheck={async (site) => {
            setCheckingIds((current) => [...current, site.id]);
            setNotice("");
            try {
              const result = await mutate<AvailabilityCheck>(`/api/admin/sites/${site.id}/check`, "POST");
              if (!result.success) {
                setError(`${site.nameZh}探测失败：${result.errorMessage ?? `HTTP ${result.httpStatus}`}。`);
                return;
              }
              const { healthStatus, healthCheckedAt, healthLastSuccessAt, healthConsecutiveFailures } = result;
              setDashboard((current) => ({ ...current, sites: current.sites.map((item) =>
                item.id === site.id && item.url === site.url
                  ? { ...item, healthStatus, healthCheckedAt, healthLastSuccessAt, healthConsecutiveFailures } : item,
              ) }));
              broadcastHealthChange();
              setNotice(`${site.nameZh}探测成功（HTTP ${result.httpStatus}，${result.durationMs} 毫秒），已更新为可用。`);
            } catch {
              // mutate shows API errors in the admin alert.
            } finally {
              setCheckingIds((current) => current.filter((id) => id !== site.id));
            }
          }}
          onDelete={async (site, permanent) => {
            if (!window.confirm(permanent ? `永久删除“${site.nameZh}”？此操作无法恢复。` : `把“${site.nameZh}”移入回收站？`)) return;
            await mutate(`/api/admin/sites/${site.id}${permanent ? "?permanent=1" : ""}`, "DELETE");
            await load();
          }}
          onRestore={async (site) => { await mutate(`/api/admin/sites/${site.id}`, "PATCH", { action: "restore" }); await load(); }}
        />}

        {tab === "categories" && <CategoryManager dashboard={dashboard} setDashboard={setDashboard} mutate={mutate} setNotice={setNotice} />}
        {tab === "tags" && <TagManager dashboard={dashboard} setDashboard={setDashboard} mutate={mutate} reload={load} setNotice={setNotice} />}
        {tab === "settings" && archiveBackup && <SearchModelSettings />}
        {tab === "settings" && <SettingsManager settings={dashboard.settings} onSaved={async () => { await load(); setNotice("网站设置已保存"); }} mutate={mutate} />}
        {tab === "backup" && <BackupManager cloudflare={cloudflare} archive={archiveBackup} reload={load} setNotice={setNotice} setError={setError} />}
      </main>

      {editingSite !== undefined && <SiteFormModal site={editingSite} categories={dashboard.categories} tagGroups={dashboard.tagGroups} onClose={() => setEditingSite(undefined)} onSaved={load} />}
    </div>
  );
}

function CategoryManager({ dashboard, setDashboard, mutate, setNotice }: {
  dashboard: DashboardData;
  setDashboard: React.Dispatch<React.SetStateAction<DashboardData>>;
  mutate: <T>(url: string, method: string, data?: unknown) => Promise<T>;
  setNotice: (value: string) => void;
}) {
  type Order = { manual: boolean; siteIds: number[]; timings: Record<number, MainlandTiming> };
  type OrderTarget = { id: number | "home"; name: string };
  const [selected, setSelected] = useState<{ category: OrderTarget; order: Order }>();
  const [pending, setPending] = useState(false);

  async function showOrder(category: OrderTarget, siteIds?: number[] | null) {
    if (pending) return;
    setNotice("");
    setPending(true);
    try {
      const order = await mutate<Order>(`/api/admin/categories/${category.id}`, siteIds === undefined ? "GET" : "PATCH",
        siteIds === undefined ? undefined : { siteIds });
      setSelected({ category, order });
      if (siteIds !== undefined) {
        setDashboard(current => category.id === "home"
          ? { ...current, home: { manual: order.manual, total: order.siteIds.length } }
          : { ...current, categories: current.categories.map(item =>
          item.id === category.id ? { ...item, manualSiteOrder: order.manual } : item) });
      }
    } catch {
      // mutate displays errors; retain the last confirmed order.
    } finally {
      setPending(false);
    }
  }

  if (selected) {
    const { category, order } = selected;
    const sites = new Map(dashboard.sites.map(site => [site.id, site]));
    const items = order.siteIds.flatMap(id => {
      const site = sites.get(id);
      return site ? [{ ...site, name: site.nameZh }] : [];
    });
    return <section className="admin-panel category-sites">
      <div className="panel-heading">
        <div>
          <h2>{category.name} · {order.siteIds.length} 个网站</h2>
          <p role="status">{pending ? "正在保存…" : order.manual ? "手动排序 · 已保存，新网站排在末尾。" : "自动排序 · 当前按简体中文顺序预览。"}
            {category.id === "home" ? "三种语言的首页共用手动顺序，不影响各分类。" : "三种语言共用此分类的手动顺序，不影响首页和其他分类。"}</p>
          <p>修改序号后按回车或点别处即可移位并保存，按 Esc 取消。也可拖动或点击上下箭头。</p>
          <p>大陆访问耗时为电信、联通、移动的 HTTP 请求平均值，三网数据不全时显示「—」。</p>
        </div>
        <div className="row-actions">
          {order.manual && <button disabled={pending} onClick={() => {
            if (window.confirm(`清除「${category.name}」的手动顺序，恢复各语言的自动排序？`)) void showOrder(category, null);
          }}>恢复自动排序</button>}
          <button disabled={pending} onClick={() => setSelected(undefined)}>返回分类</button>
        </div>
      </div>
      {items.length !== order.siteIds.length ? <p role="alert">网站列表已变化，请刷新页面。</p>
        : !items.length ? <p>此分类暂无网站。</p>
        : <SortableAdminList editablePositions items={items} onChange={next => showOrder(category, next.map(item => item.id))}
            render={site => <>
              <ResourceLogo className="category-order-logo" name={site.name} path={site.logoPath} />
              <div className="row-copy"><strong>{site.name}</strong>
                <span>{!site.published && "未发布 · "}{category.id !== "home" && site.category.id !== category.id && "附加分类 · "}{site.url}</span>
              </div>
              <MainlandLatency {...order.timings[site.id]} />
            </>} />}
    </section>;
  }
  async function add() {
    const name = window.prompt("新分类名称"); if (!name) return;
    const category = await mutate<Category>("/api/admin/categories", "POST", { name, icon: "BookHeart", color: "#36b7c9", description: "", enabled: true });
    setDashboard((current) => ({ ...current, categories: [...current.categories, category] }));
  }
  async function edit(category: Category) {
    const name = window.prompt("分类名称", category.name); if (!name) return;
    const description = window.prompt("分类说明", category.description) ?? category.description;
    const updated = await mutate<Category>(`/api/admin/categories/${category.id}`, "PUT", { ...category, name, description });
    setDashboard((current) => ({ ...current, categories: current.categories.map((item) => item.id === category.id ? updated : item) }));
  }
  async function remove(category: Category) {
    if (!window.confirm(`删除分类“${category.name}”？其中的网站会移到另一个分类。`)) return;
    const replacement = dashboard.categories.find((item) => item.id !== category.id);
    await mutate(`/api/admin/categories/${category.id}${replacement ? `?replacement=${replacement.id}` : ""}`, "DELETE");
    window.location.reload();
  }
  return <section className="admin-panel category-manager">
    <div className="panel-heading">
      <div><h2>分类顺序</h2><p>拖动调整分类顺序。点击「网站排序」调整首页或分类内的网站。</p></div>
      <button className="primary-button" onClick={() => void add()}><Plus />新增分类</button>
    </div>
    <div className="sortable-admin-row home-order">
      <span className="row-color"><House aria-hidden="true" /></span>
      <div className="row-copy"><strong>首页</strong>
        <span>{dashboard.home?.manual ? "手动排序" : "自动排序"} · {dashboard.home?.total ?? 0} 个已发布网站</span>
      </div>
      <div className="row-actions">
        <button className="category-order-open" aria-label="首页的网站排序" disabled={pending}
          onClick={() => void showOrder({ id: "home", name: "首页" })}>网站排序</button>
      </div>
    </div>
    <SortableAdminList items={dashboard.categories} onChange={async (items) => {
      setNotice("");
      await mutate("/api/admin/categories/reorder", "POST", { ids: items.map(item => item.id) });
      setDashboard(current => ({ ...current, categories: items }));
      setNotice("分类顺序已保存");
    }} render={category => <>
      <span className="row-color" style={{ background: category.color }}><CategoryIcon name={category.icon} /></span>
      <div className="row-copy"><strong>{category.name}</strong>
        <span>{category.manualSiteOrder ? "手动排序" : "自动排序"} · {category.siteCount ?? 0} 个已发布网站</span>
      </div>
      <div className="row-actions">
        <button className="category-order-open" aria-label={`${category.name}的网站排序`} disabled={pending}
          onClick={() => void showOrder(category)}>网站排序</button>
        <button onClick={() => void edit(category)}>编辑</button>
        <button className="danger" onClick={() => void remove(category)}>删除</button>
      </div>
    </>} />
  </section>;
}

function TagManager({ dashboard, setDashboard, mutate, reload, setNotice }: {
  dashboard: DashboardData;
  setDashboard: React.Dispatch<React.SetStateAction<DashboardData>>;
  mutate: <T>(url: string, method: string, data?: unknown) => Promise<T>;
  reload: () => Promise<void>;
  setNotice: (value: string) => void;
}) {
  async function addGroup() { const name = window.prompt("新标签组名称"); if (!name) return; await mutate("/api/admin/tag-groups", "POST", { name, selectionMode: "multiple", enabled: true }); await reload(); }
  async function editGroup(group: TagGroup) { const name = window.prompt("标签组名称", group.name); if (!name) return; await mutate(`/api/admin/tag-groups/${group.id}`, "PUT", { name, selectionMode: group.selectionMode, enabled: group.enabled }); await reload(); }
  async function removeGroup(group: TagGroup) { if (!window.confirm(`删除标签组“${group.name}”？`)) return; await mutate(`/api/admin/tag-groups/${group.id}`, "DELETE"); await reload(); }
  async function addTag(group: TagGroup) { const name = window.prompt(`在“${group.name}”中新增标签`); if (!name) return; await mutate("/api/admin/tags", "POST", { groupId: group.id, name, color: "#7c8cf8", enabled: true }); await reload(); }
  async function editTag(tag: Tag) { const name = window.prompt("标签名称", tag.name); if (!name) return; await mutate(`/api/admin/tags/${tag.id}`, "PUT", { groupId: tag.groupId, name, color: tag.color, enabled: tag.enabled }); await reload(); }
  async function removeTag(group: TagGroup, tag: Tag) { if (!window.confirm(`删除标签“${tag.name}”？`)) return; const replacement = group.tags.find((item) => item.id !== tag.id); await mutate(`/api/admin/tags/${tag.id}${replacement ? `?replacement=${replacement.id}` : ""}`, "DELETE"); await reload(); }
  return <section className="admin-panel"><div className="panel-heading"><div><h2>标签组与标签</h2><p>拖动或使用上移、下移按钮调整标签组及组内标签。</p></div><button className="primary-button" onClick={() => void addGroup()}><Plus />新增标签组</button></div><SortableAdminList items={dashboard.tagGroups} onChange={async (items) => { setNotice(""); await mutate("/api/admin/tag-groups/reorder", "POST", { ids: items.map((item) => item.id) }); setDashboard((current) => ({ ...current, tagGroups: items })); setNotice("标签组顺序已保存"); }} render={(group) => <div className="tag-group-admin"><header><div><strong>{group.name}</strong><span>{group.selectionMode === "single" ? "单选" : "多选"} · {group.tags.length} 个标签</span></div><div className="row-actions"><button onClick={() => void addTag(group)}>加标签</button><button onClick={() => void editGroup(group)}>编辑</button><button className="danger" onClick={() => void removeGroup(group)}>删除</button></div></header><SortableAdminList items={group.tags} onChange={async (items) => { setNotice(""); await mutate("/api/admin/tags/reorder", "POST", { ids: items.map((item) => item.id) }); setDashboard((current) => ({ ...current, tagGroups: current.tagGroups.map((item) => item.id === group.id ? { ...item, tags: items } : item) })); setNotice("标签顺序已保存"); }} render={(tag) => <><span className="tag-color" style={{ background: tag.color }} /><strong>{tag.name}</strong><div className="row-actions"><button onClick={() => void editTag(tag)}>编辑</button><button className="danger" onClick={() => void removeTag(group, tag)}>删除</button></div></>} /></div>} /></section>;
}

function SettingsManager({ settings, mutate, onSaved }: { settings: SiteSettings; mutate: <T>(url: string, method: string, data?: unknown) => Promise<T>; onSaved: () => void | Promise<void> }) {
  const [form, setForm] = useState(settings);
  return <section className="admin-panel settings-panel"><div className="panel-heading"><div><h2>前台品牌与说明</h2><p>修改后会立即反映到首页、关于页和浏览器标题。</p></div></div><form onSubmit={async (event) => { event.preventDefault(); await mutate("/api/admin/settings", "PUT", form); document.title = form.siteName.trim(); await onSaved(); }}><div className="form-grid two"><label><span>网站名称</span><input value={form.siteName} onChange={(event) => setForm({ ...form, siteName: event.target.value })} required /></label><label><span>主题颜色</span><input type="color" value={form.primaryColor} onChange={(event) => setForm({ ...form, primaryColor: event.target.value })} /></label></div><label><span>副标题</span><input value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} required /></label><label><span>首页介绍</span><textarea rows={3} value={form.heroText} onChange={(event) => setForm({ ...form, heroText: event.target.value })} required /></label><label><span>关于本站</span><textarea rows={8} value={form.aboutText} onChange={(event) => setForm({ ...form, aboutText: event.target.value })} required /></label><button className="primary-button" type="submit"><Save />保存设置</button></form></section>;
}

function BackupManager({ cloudflare, archive, reload, setNotice, setError }: { cloudflare: boolean; archive: boolean; reload: () => Promise<void>; setNotice: (value: string) => void; setError: (value: string) => void }) {
  const [busy, setBusy] = useState(false);
  async function importFile(file: File) {
    const json = !archive || /.json$/i.test(file.name);
    const limit = json ? 4 : 32;
    setError("");
    setNotice("");
    if (archive && file.size > limit * 1024 * 1024) { setError("备份文件不能超过 " + limit + " MiB"); return; }
    if (!window.confirm("导入将替换备份所包含的网站数据，管理员账号不会改变。继续吗？")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/import", { method: "POST", headers: { "Content-Type": json ? "application/json" : "application/zip" }, body: file });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.ok) throw new Error(result?.error?.message || "导入失败（HTTP " + response.status + ")");
      await reload(); setNotice("备份数据已导入");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "导入失败"); }
    finally { setBusy(false); }
  }
  return <section className="admin-panel backup-panel">
    <div className="panel-heading"><div><h2>数据备份与迁移</h2><p>{archive ? "备份包含网站数据、Logo、封面和上传图片。" : "备份不包含上传图片，请另行备份 " + (cloudflare ? "R2 图片桶。" : "data/uploads。")}</p></div></div>
    <div className="backup-cards">
      <a className="backup-card" href={archive ? "/api/admin/backup" : "/api/admin/export"}>
        <span className="backup-card-head"><Download /><strong>导出备份</strong></span>
        <span className="backup-card-desc">{archive ? "下载 ZIP 备份文件。" : "下载备份文件。"}</span>
      </a>
      <label className="backup-card">
        <span className="backup-card-head"><Upload /><strong>{busy ? "正在恢复…" : "导入备份"}</strong></span>
        <span className="backup-card-desc">{archive ? "ZIP 格式，最大 128 MiB，兼容旧版备份。" : "选择备份文件。"}</span>
        <input type="file" disabled={busy} accept={archive ? ".zip,.json" : ".json"} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void importFile(file); }} />
      </label>
    </div>
  </section>;
}
