import * as AdminSuggestion from "@/app/api/admin/suggestions/[id]/route";
import * as AdminSuggestions from "@/app/api/admin/suggestions/route";
import * as SuggestionChallenge from "@/app/api/v1/suggestions/challenge/route";
import * as Suggestions from "@/app/api/v1/suggestions/route";
import { fail } from "@/lib/api";
import * as AdminAuthLogin from "@/app/api/admin/auth/login/route";
import * as AdminAuthLogout from "@/app/api/admin/auth/logout/route";
import * as AdminAuthPassword from "@/app/api/admin/auth/password/route";
import * as AdminAuthStatus from "@/app/api/admin/auth/status/route";
import * as AdminDashboard from "@/app/api/admin/dashboard/route";
import * as AdminAuthSetup from "@/app/api/admin/auth/setup/route";
import * as AdminCategories from "@/app/api/admin/categories/route";
import * as AdminCategoriesReorder from "@/app/api/admin/categories/reorder/route";
import * as AdminCategoryId from "@/app/api/admin/categories/[id]/route";
import * as AdminSettings from "@/app/api/admin/settings/route";
import * as AdminSites from "@/app/api/admin/sites/route";
import * as AdminSitesReorder from "@/app/api/admin/sites/reorder/route";
import * as AdminSiteId from "@/app/api/admin/sites/[id]/route";
import * as AdminSiteCheck from "@/app/api/admin/sites/[id]/check/route";
import * as AdminUpload from "@/app/api/admin/upload/route";
import * as AdminExport from "@/app/api/admin/export/route";
import * as AdminImport from "@/app/api/admin/import/route";
import * as AdminTagGroups from "@/app/api/admin/tag-groups/route";
import * as AdminTagGroupsReorder from "@/app/api/admin/tag-groups/reorder/route";
import * as AdminTagGroupId from "@/app/api/admin/tag-groups/[id]/route";
import * as AdminTags from "@/app/api/admin/tags/route";
import * as AdminTagsReorder from "@/app/api/admin/tags/reorder/route";
import * as AdminTagId from "@/app/api/admin/tags/[id]/route";
import * as AdminMainlandAccess from "@/app/api/admin/mainland-access/route";
import * as AdminMainlandAccessId from "@/app/api/admin/mainland-access/[id]/route";
import * as AdminFeatured from "@/app/api/admin/featured/route";
import * as AdminFeaturedId from "@/app/api/admin/featured/[id]/route";
import * as AdminComments from "@/app/api/admin/comments/route";
import * as V1Categories from "@/app/api/v1/categories/route";
import * as V1Openapi from "@/app/api/v1/openapi/route";
import * as V1MainlandConnectivity from "@/app/api/v1/mainland-connectivity/route";
import * as V1Settings from "@/app/api/v1/settings/route";
import * as V1Sites from "@/app/api/v1/sites/route";
import * as V1TagGroups from "@/app/api/v1/tag-groups/route";
import * as V1SitesSlugCommentsChallenge from "@/app/api/v1/sites/[slug]/comments/challenge/route";
import * as V1SitesSlugComments from "@/app/api/v1/sites/[slug]/comments/route";
import * as AdminCommentsId from "@/app/api/admin/comments/[id]/route";
import * as V1SitesSlug from "@/app/api/v1/sites/[slug]/route";
import * as UploadsName from "@/app/api/uploads/[name]/route";

function route<P extends string>(path: P, handlers: object) {
  const param = /:([a-z]+)/i.exec(path)?.[1];
  const pattern = param ? new RegExp(`^${path.replace(`:${param}`, "([^/]+)")}$`) : null;
  type Handler = (request: Request, context: { params: Promise<Record<string, string>> }) => Promise<Response>;
  const methods = Object.keys(handlers).filter((method) => /^[A-Z]+$/.test(method));
  if (methods.includes("GET")) methods.push("HEAD");
  return { path, param, pattern, handlers: handlers as Record<string, Handler | undefined>,
    allow: { Allow: [...methods, "OPTIONS"].join(", ") } };
}

const routes = [
  route("/api/admin/suggestions/:id", AdminSuggestion),
  route("/api/admin/suggestions", AdminSuggestions),
  route("/api/v1/suggestions/challenge", SuggestionChallenge),
  route("/api/v1/suggestions", Suggestions),
  route("/api/admin/auth/login", AdminAuthLogin),
  route("/api/admin/auth/logout", AdminAuthLogout),
  route("/api/admin/auth/password", AdminAuthPassword),
  route("/api/admin/auth/status", AdminAuthStatus),
  route("/api/admin/auth/setup", AdminAuthSetup),
  route("/api/admin/dashboard", AdminDashboard),
  route("/api/admin/categories/reorder", AdminCategoriesReorder),
  route("/api/admin/categories", AdminCategories),
  route("/api/admin/categories/:id", AdminCategoryId),
  route("/api/admin/sites/reorder", AdminSitesReorder),
  route("/api/admin/sites/:id/check", AdminSiteCheck),
  route("/api/admin/sites", AdminSites),
  route("/api/admin/sites/:id", AdminSiteId),
  route("/api/admin/upload", AdminUpload),
  route("/api/admin/export", AdminExport),
  route("/api/admin/import", AdminImport),
  route("/api/admin/tag-groups/reorder", AdminTagGroupsReorder),
  route("/api/admin/tag-groups", AdminTagGroups),
  route("/api/admin/tag-groups/:id", AdminTagGroupId),
  route("/api/admin/tags/reorder", AdminTagsReorder),
  route("/api/admin/tags", AdminTags),
  route("/api/admin/tags/:id", AdminTagId),
  route("/api/admin/comments", AdminComments),
  route("/api/admin/mainland-access", AdminMainlandAccess),
  route("/api/admin/mainland-access/:id", AdminMainlandAccessId),
  route("/api/admin/featured", AdminFeatured),
  route("/api/admin/featured/:id", AdminFeaturedId),
  route("/api/v1/categories", V1Categories),
  route("/api/v1/openapi", V1Openapi),
  route("/api/v1/settings", V1Settings),
  route("/api/v1/mainland-connectivity", V1MainlandConnectivity),
  route("/api/v1/sites", V1Sites),
  route("/api/v1/tag-groups", V1TagGroups),
  route("/api/v1/sites/:slug/comments/challenge", V1SitesSlugCommentsChallenge),
  route("/api/v1/sites/:slug/comments", V1SitesSlugComments),
  route("/api/admin/comments/:id", AdminCommentsId),
  route("/api/v1/sites/:slug", V1SitesSlug),
  route("/api/uploads/:name", UploadsName),
];

export function decodePath(value: string) {
  try {
    const decoded = decodeURIComponent(value);
    return decoded && !decoded.includes("/") ? decoded : null;
  } catch {
    return null;
  }
}

export async function dispatchApi(request: Request, path: string) {
  for (const { path: template, pattern, param, handlers, allow } of routes) {
    const match = pattern?.exec(path);
    if (pattern ? !match : template !== path) continue;
    const value = match ? decodePath(match[1]) : null;
    if (param && value === null) break;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: allow });
    const method = request.method === "HEAD" ? "GET" : request.method;
    const action = handlers[method];
    if (!action) {
      const response = fail(405, "METHOD_NOT_ALLOWED", "不支持此请求方式");
      response.headers.set("Allow", allow.Allow);
      return response;
    }
    const response = await action(request, { params: Promise.resolve(param && value ? { [param]: value } : {}) });
    if (request.method !== "HEAD") return response;
    await response.body?.cancel();
    return new Response(null, { status: response.status, headers: response.headers });
  }
  return fail(404, "NOT_FOUND", "没有找到这个地址");
}
