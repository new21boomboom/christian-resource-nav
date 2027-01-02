"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";

type Settings = { name: string; base: string; model: string; configured: boolean; enabled: boolean; limit: number; used: number };
const endpoint = "/api/admin/search-model";

export function SearchModelSettings() {
  const [config, setConfig] = useState<Settings>();
  const [busy, setBusy] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch(endpoint, { cache: "no-store" }).then(r => r.json()).then(body => {
      if (!body.ok) throw Error();
      setConfig(body.data);
    }).catch(() => setMessage("无法读取 AI 搜索设置，请刷新后重试。"));
  }, []);
  async function run(form: HTMLFormElement, action: string) {
    if (busy) return;
    const values = new FormData(form);
    setBusy(true);
    setMessage("正在处理…");
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(values), enabled: action === "save" && values.has("enabled"),
          clear: values.has("clear"), action }) });
      const body = await response.json();
      if (!response.ok || !body.ok) throw Error(body.error?.message || "操作失败");
      if (action === "models") {
        setModels(body.data.models);
        setMessage("读取到 " + body.data.models.length + " 个模型，可选择或手动填写。");
      } else if (action === "test") setMessage("测试成功，模型返回了有效的搜索关键词。");
      else {
        setConfig(body.data);
        (form.elements.namedItem("key") as HTMLInputElement).value = "";
        (form.elements.namedItem("clear") as HTMLInputElement).checked = false;
        setMessage(body.data.enabled ? "已保存，AI 搜索已启用。" : "已保存，当前仅使用站内推荐。");
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : "操作失败"); }
    finally { setBusy(false); }
  }
  return <section className="admin-panel settings-panel" style={{ marginTop: 20, marginBottom: 20 }}>
    <div className="panel-heading"><div><h2>AI 搜索推荐</h2>
      <p>启用后，仅在关键词搜索没有匹配资源时自动调用模型。只推荐已发布的网站。</p></div></div>
    {config && <form onSubmit={e => { e.preventDefault(); void run(e.currentTarget, "save"); }}>
      <div className="form-grid two">
        <label><span>服务名称</span><input name="name" defaultValue={config.name} maxLength={80} placeholder="自定义名称" /></label>
        <label><span>API 地址</span><input type="url" required name="base" defaultValue={config.base} onChange={() => setModels([])} placeholder="https://api.example.com/v1" /></label>
        <label><span>模型名称</span><input name="model" defaultValue={config.model} list="search-models" maxLength={150} placeholder="读取列表或手动输入模型 ID" />
          <datalist id="search-models">{models.map(id => <option key={id} value={id} />)}</datalist></label>
        <label><span>API 密钥</span><input type="password" autoComplete="new-password" name="key" placeholder={config.configured ? "已配置，留空保留" : "请输入密钥"} /></label>
        <label><span>每日请求上限 · 今日已用 {config.used} 次</span><input type="number" name="limit" min={1} max={1000} defaultValue={config.limit} required /></label>
      </div>
      <p style={{fontSize: 14, lineHeight: 1.7}}>使用兼容 Chat Completions 的 HTTPS 服务。更换地址需重新填写密钥。按香港时间每日零点重置；测试模型可能产生费用，不计入访客额度。</p>
      <div style={{display:"flex", gap:20, flexWrap:"wrap"}}>
        <label><input style={{width:"auto"}} type="checkbox" name="enabled" defaultChecked={config.enabled} /> 启用 AI 搜索</label>
        <label><input style={{width:"auto"}} type="checkbox" name="clear" /> 清除密钥（请同时停用）</label>
      </div>
      <div style={{display:"flex", gap:12, flexWrap:"wrap"}}>
        <button type="button" disabled={busy} className="comment-secondary" onClick={e => void run(e.currentTarget.form!, "models")}>读取模型列表</button>
        <button type="button" disabled={busy} className="comment-secondary" onClick={e => void run(e.currentTarget.form!, "test")}>测试模型</button>
        <button type="submit" disabled={busy} className="primary-button"><Save />保存 AI 设置</button>
      </div>
    </form>}
    <p role="status">{message}</p>
  </section>;
}
