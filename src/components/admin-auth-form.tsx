"use client";

import { useState } from "react";
import { KeyRound, LoaderCircle, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function AdminAuthForm({ mode, siteName, moderationOnly = false, passwordChanged = false }: { mode: "login" | "setup"; siteName: string; moderationOnly?: boolean; passwordChanged?: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setup = mode === "setup";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (setup && password !== confirm) return setError("两次输入的密码不一致");
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error?.message || "操作失败");
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "操作失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <BrandMark name={siteName} />
        <div className="auth-heading"><span>{setup ? "FIRST SETUP" : "ADMIN LOGIN"}</span><h1>{setup ? "创建管理员" : "欢迎回来"}</h1><p>{setup ? "首次启动只需创建一个本地管理员账号。" : moderationOnly ? "登录后审核留言或更新大陆直连状态。" : "登录后管理网站、标签与排序。"}</p></div>
        {passwordChanged && <p className="comment-notice" role="status">密码已修改，请用新密码登录。</p>}
        <form onSubmit={submit}>
          <label><span>用户名</span><div><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} required minLength={setup ? 3 : 1} autoComplete="username" /></div></label>
          <label><span>密码</span><div><KeyRound size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={setup ? 10 : 1} autoComplete={setup ? "new-password" : "current-password"} /></div></label>
          {setup && <label><span>再次输入密码</span><div><KeyRound size={18} /><input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required minLength={10} autoComplete="new-password" /></div></label>}
          {error && <p className="form-error">{error}</p>}
          <button type="submit" disabled={busy}>{busy && <LoaderCircle className="spin" size={18} />}{setup ? "创建并进入后台" : "登录管理后台"}</button>
        </form>
        <Link href="/">← 返回公开首页</Link>
      </div>
    </main>
  );
}
