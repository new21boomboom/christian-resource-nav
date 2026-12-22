import { useEffect, useState } from "react";
import { AdminConsole } from "@/components/admin-console";
import type { AdminSite, Category, SiteSettings, TagGroup } from "@/lib/types";

type Dashboard = { settings: SiteSettings; categories: Category[]; tagGroups: TagGroup[]; sites: AdminSite[] };

export default function AdminPage({ siteName, analytics }: { siteName: string; analytics?: boolean }) {
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [error, setError] = useState("");

  useEffect(() => {
    void import("./admin.css");
    const controller = new AbortController();
    async function load() {
      try {
        const statusResponse = await fetch("/api/admin/auth/status", { cache: "no-store", signal: controller.signal });
        const status = await statusResponse.json();
        if (controller.signal.aborted) return;
        if (!statusResponse.ok || !status.ok) throw new Error(status.error?.message || "无法验证登录状态");
        if (!status.data.authenticated) {
          window.location.replace("/admin/login");
          return;
        }
        const response = await fetch("/api/admin/dashboard", { cache: "no-store", signal: controller.signal });
        const body = await response.json();
        if (!response.ok || !body.ok) throw new Error(body.error?.message || "无法读取后台数据");
        setDashboard(body.data);
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "无法打开后台");
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  if (error) return <main className="detail-state"><p role="alert">{error}</p><button className="comment-secondary" type="button" onClick={() => window.location.reload()}>重试</button></main>;
  if (!dashboard) return <main className="detail-state"><p role="status">正在读取后台…</p></main>;
  return <AdminConsole initialDashboard={dashboard} cloudflare={false} archiveBackup analytics={analytics} probeSource="香港 VPS" runtimeLabel="HONG KONG VPS ADMIN" />;
}
