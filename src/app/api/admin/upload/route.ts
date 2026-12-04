import { randomBytes } from "node:crypto";
import { saveUpload } from "@/lib/uploads";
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
    const fileName = `${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;
    await saveUpload(fileName, await file.arrayBuffer());
    return created({ path: `/api/uploads/${fileName}` });
  }, { mutate: true });
}
