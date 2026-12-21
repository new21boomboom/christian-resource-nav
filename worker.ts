// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore OpenNext creates this module after Next.js has type-checked.
import app from "./.open-next/worker.js";
import { createWorker, type WorkerEnv } from "./src/lib/worker-handler";

export default createWorker<WorkerEnv & { AIFAMILY_MODERATION_ORIGIN?: string }>(async (request, env, ctx) => {
  if (env.AIFAMILY_MODERATION_ORIGIN) {
    const { pathname } = new URL(request.url);
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const target = /^\/admin\/?$/.test(pathname) ? "/admin" : "/admin/login";
      return Response.redirect(new URL(target, env.AIFAMILY_MODERATION_ORIGIN), 307);
    }
    if (pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
      return Response.json({ ok: false, error: { code: "NOT_FOUND", message: "这个管理接口已下线" } }, { status: 404 });
    }
  }
  return app.fetch(request, env, ctx);
});
