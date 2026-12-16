import { ArrowUpRight, Inbox, KeyRound, LogOut, MessageSquareText, Radio, Star } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { CommentModeration } from "@/components/comment-moderation";
import { PasswordForm } from "./password-form";
import "./admin.css";

const FeaturedPanel = lazy(() => import("./featured-panel"));
const MainlandAccessPanel = lazy(() => import("./mainland-access-panel"));
const sections = [
  { id: "comments", label: "留言审核", Icon: MessageSquareText },
  { id: "suggestions", label: "投稿审核", Icon: Inbox },
  { id: "mainland", label: "连接状态", Icon: Radio },
  { id: "featured", label: "编辑推荐", Icon: Star },
  { id: "account", label: "修改密码", Icon: KeyRound },
] as const;
type Section = typeof sections[number]["id"];

export default function AdminPage({ siteName }: { siteName: string }) {
  const [panel, setPanel] = useState<Section>("comments");
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [authorizationAttempt, setAuthorizationAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function authorize() {
      try {
        const response = await fetch("/api/admin/auth/status", { cache: "no-store", signal: controller.signal });
        const body = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok || !body.ok) throw new Error(body.error?.message || "无法验证登录状态");
        if (!body.data.authenticated) {
          window.location.replace("/admin/login");
          return;
        }
        setAuthorized(true);
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "无法验证登录状态");
      }
    }
    void authorize();
    return () => controller.abort();
  }, [authorizationAttempt]);

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      const response = await fetch("/api/admin/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("退出失败，请重试");
      window.location.replace("/admin/login");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "退出失败，请重试");
      setSigningOut(false);
    }
  }

  if (!authorized) return <main className="detail-state">
    {error ? <><p role="alert">{error}</p><button className="comment-secondary" type="button" onClick={() => {
      setError("");
      setAuthorizationAttempt((attempt) => attempt + 1);
    }}>重试</button></> : <p role="status">正在验证登录状态…</p>}
  </main>;

  const activeSection = sections.find(({ id }) => id === panel)!;
  return <div className="workspace-admin">
    <aside className="workspace-admin-sidebar">
      <div className="workspace-admin-brand"><BrandMark name={siteName} compact /><span>管理后台</span></div>
      <nav className="workspace-admin-nav" aria-label="后台功能">
        {sections.map(({ id, label, Icon }) => <button key={id} type="button" aria-current={panel === id ? "page" : undefined}
          onClick={() => { setPanel(id); setError(""); }}><Icon aria-hidden="true" size={18} /><span>{label}</span></button>)}
      </nav>
      <div className="workspace-admin-account">
        <a href="/" target="_blank" rel="noreferrer">查看网站 <ArrowUpRight size={16} aria-hidden="true" /></a>
        <button type="button" aria-label="退出登录" title="退出登录" disabled={signingOut} onClick={() => void signOut()}>
          <LogOut size={17} aria-hidden="true" /><span>{signingOut ? "正在退出…" : "退出登录"}</span>
        </button>
      </div>
    </aside>
    <main className="workspace-admin-main" id="admin-content">
      <header className="workspace-admin-heading">
        <h1>{activeSection.label}</h1>
        {panel === "comments" && <p>通过后，留言会显示在对应的资源详情页。</p>}
        {panel === "suggestions" && <p>采纳仅记录审核结果，资源需另行收录。请先核实投稿网址。</p>}
        {panel === "mainland" && <p>查看每日探测结果，或手动确认官网在线与大陆直连状态。</p>}
        {panel === "featured" && <p>推荐资源在首页优先显示，并带有推荐标记。</p>}
        {panel === "account" && <p>保存新密码后，需要重新登录。</p>}
      </header>
      {error && <p className="comment-error workspace-admin-feedback" role="alert">{error}</p>}
      <section className="workspace-admin-surface" aria-label={activeSection.label}>
        <Suspense fallback={<p role="status">正在加载…</p>}>
          {panel === "comments" && <CommentModeration />}
          {panel === "suggestions" && <CommentModeration suggestions />}
          {panel === "mainland" && <MainlandAccessPanel />}
          {panel === "featured" && <FeaturedPanel />}
          {panel === "account" && <PasswordForm />}
        </Suspense>
      </section>
    </main>
  </div>;
}
