import { createWorker, type WorkerEnv } from "@/lib/worker-handler";
import { fail } from "@/lib/api";
import { visibleMembership } from "@/lib/repositories/catalog";
import { decodePath, dispatchApi } from "./routes";
import { inRequest } from "./runtime";

interface Env extends WorkerEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
}

async function asset(env: Env, url: URL, path: string) {
  return env.ASSETS.fetch(new URL(path, url).href);
}

async function fetchApp(request: Request, env: Env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const { method } = request;
  const read = method === "GET" || method === "HEAD";

  if (path.startsWith("/sites/") && read) {
    const match = /^\/sites\/([^/]+)\/?$/.exec(path);
    const slug = match && decodePath(match[1]);
    const site = slug && (await env.DB.prepare(`SELECT s.id FROM sites s JOIN categories c ON c.id = s.category_id
      WHERE s.slug = ? AND s.published = 1 AND s.deleted_at IS NULL AND ${visibleMembership}`).bind(slug).all<{ id: number }>()).results[0];
    if (!slug || !site) return new Response("Resource not found", { status: 404 });
    const rendered = await asset(env, url, `/_detail/site-${encodeURIComponent(slug)}`);
    return rendered.ok ? rendered : asset(env, url, "/_detail/fallback");
  }
  if (read && /^\/admin(?:\/login)?\/?$/.test(path)) {
    return asset(env, url, path.replace(/\/$/, "") === "/admin" ? "/_detail/admin" : "/_detail/login");
  }
  if (path.startsWith("/api/")) return inRequest(request, env, () => dispatchApi(request, path.replace(/\/$/, "")));
  return fail(404, "NOT_FOUND", "\u6ca1\u6709\u627e\u5230\u8fd9\u4e2a\u5730\u5740");
}

export default createWorker(fetchApp);
