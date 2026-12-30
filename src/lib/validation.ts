import { z } from "zod";
import { mainlandAccessStatuses } from "@/lib/types";

const colorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "颜色必须是六位十六进制色值");

function storeUrl(host: string, isListing: (url: URL) => boolean) {
  return z.url().refine((value) => {
    const url = URL.parse(value);
    return url?.protocol === "https:" && url.host === host && !url.username && !url.password && isListing(url);
  }, "请输入官方商店应用详情链接").nullable().optional();
}

const imagePathSchema = z.string().trim().max(500)
  .regex(/^\/(?:api\/uploads|site-images)\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/i, "请选择本站的介绍配图");
const imagePathsSchema = z.array(imagePathSchema).max(10, "最多上传 10 张介绍配图")
  .refine((paths) => new Set(paths).size === paths.length, "介绍配图不能重复").optional();

const siteCopy = z.object({
  displayName: z.string().trim().min(1).max(120),
  shortDescription: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(5000),
});

export const siteInputSchema = z.object({
  translations: z.strictObject({ "zh-Hant": siteCopy.optional(), en: siteCopy.optional() }).optional(),
  nameZh: z.string().trim().min(1).max(80),
  nameOriginal: z.string().trim().max(120).nullable().optional(),
  slug: z.string().trim().max(120).optional(),
  url: z.url().refine((value) => ["http:", "https:"].includes(new URL(value).protocol), {
    message: "只允许 HTTP 或 HTTPS 地址",
  }),
  urlEn: z.string().trim().max(2048).pipe(z.url()).refine((value) => {
    const url = URL.parse(value);
    return url && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
  }, "请输入 HTTP 或 HTTPS 英文官网地址").nullable().optional(),
  shortDescription: siteCopy.shape.shortDescription,
  description: siteCopy.shape.description,
  logoPath: z.string().trim().max(500).nullable().optional(),
  imagePath: imagePathSchema.nullable().optional(),
  imagePaths: imagePathsSchema,
  imagePathsEn: imagePathsSchema,
  categoryId: z.coerce.number().int().positive(),
  extraCategoryIds: z.array(z.coerce.number().int().positive()).optional(),
  googlePlayUrl: storeUrl("play.google.com", (url) => url.pathname === "/store/apps/details" && /^[a-z0-9_]+(?:\.[a-z0-9_]+)+$/i.test(url.searchParams.get("id") ?? "")),
  appStoreUrl: storeUrl("apps.apple.com", (url) => /^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id\d+\/?$/.test(url.pathname)),
  tagIds: z.array(z.coerce.number().int().positive()).default([]),
  mainlandAccessStatus: z.enum(mainlandAccessStatuses).default("UNTESTED"),
  mainlandAccessNote: z.string().trim().max(500).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1).max(40),
  icon: z.string().trim().min(1).max(40),
  color: colorSchema,
  description: z.string().trim().max(300).default(""),
  enabled: z.boolean().default(true),
});

export const tagGroupInputSchema = z.object({
  name: z.string().trim().min(1).max(40),
  selectionMode: z.enum(["single", "multiple"]).default("multiple"),
  enabled: z.boolean().default(true),
});

export const tagInputSchema = z.object({
  groupId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(40),
  color: colorSchema,
  enabled: z.boolean().default(true),
});

export const settingsInputSchema = z.object({
  siteName: z.string().trim().min(1).max(60),
  subtitle: z.string().trim().min(1).max(120),
  logoPath: z.string().trim().max(500).nullable().optional(),
  heroText: z.string().trim().min(1).max(300),
  primaryColor: colorSchema,
  aboutText: z.string().trim().min(1).max(5000),
});

export const reorderSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1),
});

export const siteReorderSchema = z.object({
  groups: z.array(
    z.object({
      categoryId: z.coerce.number().int().positive(),
      siteIds: z.array(z.coerce.number().int().positive()),
    }),
  ),
});

export const categoryOrderSchema = z.object({
  siteIds: z.array(z.number().int().positive()).min(1).nullable(),
});
