import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError, created } from "@/lib/api";
import { adminRoute } from "@/lib/admin-route";

const mimeExtensions: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

export async function POST(request: Request) {
  return adminRoute(request, async () => {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError(400, "FILE_REQUIRED", "请选择图片文件");
    if (file.size > 2 * 1024 * 1024) throw new ApiError(400, "FILE_TOO_LARGE", "图片不能超过 2MB");
    const extension = mimeExtensions[file.type];
    if (!extension) throw new ApiError(400, "UNSUPPORTED_FILE", "只支持 PNG、JPEG、WebP 或 ICO 图片");
    const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
    const uploadDir = path.join(dataDir, "uploads");
    await mkdir(uploadDir, { recursive: true });
    const fileName = `${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;
    await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
    return created({ path: `/api/uploads/${fileName}` });
  }, { mutate: true });
}
