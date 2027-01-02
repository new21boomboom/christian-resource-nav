import type { ExecutionContext, ScheduledController } from "@cloudflare/workers-types";
import { catalogPages, catalogSchedule, publishCatalog, serveCatalog, type CatalogEnv as Env } from "./hourly-catalog";
import { application as worker } from "./application";

const app = {
  ...worker,
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    if (env.VERSION && (request.method === "GET" || request.method === "HEAD")) {
      const path = new URL(request.url).pathname;
      const page = catalogPages.find(item => item.path === path);
      if (page) return serveCatalog(request, env, ctx, page);
    }
    return worker.fetch(request, env, ctx);
  },
  scheduled(event: ScheduledController, env: Env) {
    if (event.cron === catalogSchedule) return publishCatalog(event, env);
    return worker.scheduled(event, env);
  },
};
export default app;
