import { connection } from "next/server";
import { mainlandAccessStatuses } from "@/lib/types";

const languageParameter = {
  name: "lang", in: "query",
  description: "指定繁體中文或英文，新增 displayName 並返回該語言的簡介與詳情；未翻譯時回退到簡體。nameZh、nameOriginal、分類與標籤保留原值。不傳時返回原有欄位。",
  schema: { type: "string", enum: ["zh-Hans", "zh-Hant", "en"] },
};

export async function GET() {
  await connection();
  return Response.json({
    openapi: "3.1.0",
    info: {
      title: "基督资源导航公开 API",
      version: "1.4.0",
      description: "网站在线状态来自运行环境的网络探测，可否直连由管理员维护。列表与详情返回 healthStatus（UNKNOWN、UP、DOWN）、healthCheckedAt（最近公开探测时间）、healthLastSuccessAt（最近成功时间）、mainlandAccessStatus（ACCESSIBLE、PARTIAL、INACCESSIBLE、UNTESTED）、mainlandAccessCheckedAt 与 mainlandAccessNote。旧 availabilityStatus、availabilityCheckedAt 和 availabilityNote 已弃用。",
    },
    servers: [{ url: "/api/v1" }],
    paths: {
      "/settings": { get: { summary: "读取站点设置", responses: { "200": { description: "成功" } } } },
      "/categories": { get: { summary: "读取分类列表及不重复的资源总数", responses: { "200": { description: "成功" } } } },
      "/tag-groups": { get: { summary: "读取标签组与标签", responses: { "200": { description: "成功" } } } },
      "/sites": {
        get: {
          summary: "搜索和筛选网站",
          description: "分类筛选匹配全部所属分类。每条记录的 categories 包含所有公开分类，category 为默认展示分类。提供时，googlePlayUrl 与 appStoreUrl 指向应用详情。",
          parameters: [languageParameter, ...["q", "category", "tag", "mainlandAccess", "availability", "sort", "page", "pageSize", "view"].map((name) => ({
            name,
            in: "query",
            ...(name === "availability" ? { deprecated: true } : {}),
            ...(name === "view" ? { description: "cards 仅返回卡片所需字段及前四个标签。省略时返回完整资源列表字段。" } : {}),
            schema: name === "view" ? { type: "string", enum: ["cards"] } : name === "mainlandAccess"
              ? { type: "string", enum: [...mainlandAccessStatuses, "OTHER"] }
              : name === "availability"
              ? { type: "string", enum: ["DIRECT", "OTHER", "UNSTABLE", "PARTIAL", "BLOCKED", "UNTESTED"] }
              : { type: "string" },
          }))],
          responses: { "200": { description: "成功" } },
        },
      },
      "/sites/{slug}/comments": {
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        get: {
          summary: "读取已审核通过的留言",
          parameters: [{ name: "cursor", in: "query", schema: { type: "string" } }],
          responses: {
            "200": { description: "data.items 按公开时间倒序，最多 20 条。每条包含 id、name、body、publishedAt。data.nextCursor 为下一页游标或 null。" },
            "404": { description: "资源不存在或未发布" },
          },
        },
        post: {
          summary: "提交待审核留言",
          requestBody: {
            required: true,
            content: { "application/json": { schema: {
              type: "object",
              required: ["name", "body", "challengeToken", "challengeAnswer"],
              properties: {
                name: { type: "string", minLength: 1, maxLength: 30 },
                body: { type: "string", minLength: 1, maxLength: 500 },
                challengeToken: { type: "string" },
                challengeAnswer: { type: "string", pattern: "^[0-9]{6}$" },
              },
            } } },
          },
          responses: {
            "201": { description: "留言已提交，data.status 为 PENDING" },
            "400": { description: "表单数据或验证码无效" },
            "404": { description: "资源不存在或未发布" },
            "409": { description: "当前 IP 已提交过相同留言" },
            "429": { description: "超过当前 IP 一小时内 3 条的限制", headers: { "Retry-After": { schema: { type: "integer" }, description: "距可重新提交的秒数" } } },
          },
        },
      },
      "/sites/{slug}/comments/challenge": {
        get: {
          summary: "获取一次性图片验证码",
          parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "data.token 为提交时使用的验证令牌，data.image 为 PNG 数据地址。令牌有效期为 5 分钟。" }, "404": { description: "资源不存在或未发布" } },
        },
      },
      "/sites/{slug}": {
        get: {
          summary: "读取网站详情",
          description: "imagePath 为当前语言的第一张资源配图，imagePaths 为当前语言的全部配图。英文版未设置专用配图时沿用中文版；两组均没有配图时 imagePath 为 null，imagePaths 为空数组。英文版的 url 优先使用资源的英文官方网址。",
          parameters: [languageParameter, { name: "slug", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "成功" }, "404": { description: "不存在" } },
        },
      },
    },
  });
}
