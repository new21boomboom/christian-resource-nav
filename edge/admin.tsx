import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { CommentModeration } from "@/components/comment-moderation";
import { PasswordForm } from "./password-form";

const FeaturedPanel = lazy(() => import("./featured-panel"));
const MainlandAccessPanel = lazy(() => import("./mainland-access-panel"));

export default function AdminPage() {
  const [panel, setPanel] = useState<"comments" | "mainland" | "featured">("comments");
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const passwordButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function authorize() {
      try {
        const response = await fetch("/api/admin/auth/status", { cache: "no-store", signal: controller.signal });
        const body = await response.json();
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
  }, []);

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

  if (!authorized) return <main className="detail-state"><p role="status">{error || "正在验证登录状态…"}</p></main>;

  return <main className="admin-main" style={{ maxWidth: 960, marginInline: "auto" }}>
    <header className="admin-topbar admin-edge-topbar">
      <h1>管理后台</h1>
      <div className="admin-account-actions">
        <button ref={passwordButton} className="comment-secondary" type="button" aria-expanded={changingPassword}
          aria-controls={changingPassword ? "admin-change-password" : undefined} onClick={() => setChangingPassword((open) => !open)}>修改密码</button>
        <button className="comment-secondary" type="button" disabled={signingOut} onClick={() => void signOut()}>退出登录</button>
      </div>
    </header>
    {error && <p className="comment-error" role="alert">{error}</p>}
    {changingPassword && <PasswordForm onCancel={() => {
      setChangingPassword(false);
      passwordButton.current?.focus();
    }} />}
    <nav className="admin-section-switch" aria-label="后台功能">
      <button className="comment-secondary" type="button" aria-pressed={panel === "comments"} onClick={() => setPanel("comments")}>留言审核</button>
      <button className="comment-secondary" type="button" aria-pressed={panel === "mainland"} onClick={() => setPanel("mainland")}>大陆直连</button>
      <button className="comment-secondary" type="button" aria-pressed={panel === "featured"} onClick={() => setPanel("featured")}>编辑推荐</button>
    </nav>
    {panel === "comments" ? <div className="admin-panel"><CommentModeration /></div> :
      <Suspense fallback={<p role="status">正在加载资源管理…</p>}>
        {panel === "mainland" ? <MainlandAccessPanel /> : <FeaturedPanel />}
      </Suspense>}
  </main>;
}
