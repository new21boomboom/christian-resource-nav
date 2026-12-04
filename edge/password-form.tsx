import { useEffect, useRef, useState, type FormEvent } from "react";

export function PasswordForm({ onCancel }: { onCancel: () => void }) {
  const currentInput = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { currentInput.current?.focus(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const form = new FormData(event.currentTarget);
    const currentPassword = form.get("currentPassword");
    const newPassword = form.get("newPassword");
    const confirmPassword = form.get("confirmPassword");
    if (newPassword !== confirmPassword) {
      setError("两次输入的新密码不一致");
      return;
    }
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/auth/password", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      if (response.status === 401 || response.status === 409) {
        window.location.replace("/admin/login");
        return;
      }
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error?.message || "修改失败，请重试");
      window.location.replace("/admin/login?passwordChanged=1");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "修改失败，请重试");
      saving.current = false;
      setBusy(false);
    }
  }

  return <section id="admin-change-password" className="admin-panel admin-password-panel" aria-labelledby="admin-password-title">
    <div className="panel-heading">
      <h2 id="admin-password-title">修改密码</h2>
    </div>
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>当前密码<input ref={currentInput} name="currentPassword" type="password" autoComplete="current-password" required maxLength={200} /></label>
        <label>新密码<input name="newPassword" type="password" autoComplete="new-password" required minLength={10} maxLength={200} aria-describedby="admin-password-hint" /></label>
        <p id="admin-password-hint">至少 10 个字符。保存后需要重新登录。</p>
        <label>确认新密码<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} maxLength={200} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="admin-account-actions">
          <button className="primary-button" type="submit">{busy ? "保存中…" : "保存新密码"}</button>
          <button className="comment-secondary" type="button" onClick={onCancel}>取消</button>
        </div>
      </fieldset>
    </form>
  </section>;
}
