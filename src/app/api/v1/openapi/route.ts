import { connection } from "next/server";

export async function GET(request: Request) {
  await connection();
  const origin = new URL(request.url).origin;
  return Response.json({
    openapi: "3.1.0",
    info: {
      title: "基督资源导航公开 API",
      version: "1.2.0",
      description: "网站在线状态来自当前电脑的网络探测，大陆访问状态由管理员维护。列表与详情返回 healthStatus（UNKNOWN、UP、DOWN）、healthCheckedAt（最近公开探测时间）、healthLastSuccessAt（最近成功时间）、mainlandAccessStatus（ACCESSIBLE、INACCESSIBLE、UNTESTED）、mainlandAccessCheckedAt 与 mainlandAccessNote。旧 availabilityStatus、availabilityCheckedAt 和 availabilityNote 已弃用。",
    },
    servers: [{ url: `${origin}/api/v1` }],
    paths: {
      "/settings": { get: { summary: "读取站点设置", responses: { "200": { description: "成功" } } } },
      "/categories": { get: { summary: "读取分类列表及不重复的资源总数", responses: { "200": { description: "成功" } } } },
      "/tag-groups": { get: { summary: "读取标签组与标签", responses: { "200": { description: "成功" } } } },
      "/sites": {
        get: {
          summary: "搜索和筛选网站",
          description: "分类筛选匹配全部所属分类。每条记录的 categories 包含所有公开分类，category 为默认展示分类。提供时，googlePlayUrl 与 appStoreUrl 指向应用详情。",
          parameters: ["q", "category", "tag", "mainlandAccess", "availability", "sort", "page", "pageSize"].map((name) => ({
            name,
            in: "query",
            ...(name === "availability" ? { deprecated: true } : {}),
            schema: name === "mainlandAccess"
              ? { type: "string", enum: ["ACCESSIBLE", "INACCESSIBLE", "UNTESTED", "OTHER"] }
              : name === "availability"
              ? { type: "string", enum: ["DIRECT", "OTHER", "UNSTABLE", "PARTIAL", "BLOCKED", "UNTESTED"] }
              : { type: "string" },
          })),
          responses: { "200": { description: "成功" } },
        },
      },
      "/sites/{slug}": {
        get: {
          summary: "读取网站详情",
          description: "imagePath 为资源介绍的本地配图路径，没有配图时为 null。",
          parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "成功" }, "404": { description: "不存在" } },
        },
      },
    },
  });
}
