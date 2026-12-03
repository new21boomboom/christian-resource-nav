import { readFile } from "node:fs/promises";
import path from "node:path";
import { safeFileName } from "@/lib/utils";

const mimeTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  if (safeFileName(name) !== name) return new Response("Not found", { status: 404 });
  const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
  try {
    const file = await readFile(path.join(dataDir, "uploads", name));
    return new Response(file, {
      headers: {
        "Content-Type": mimeTypes[path.extname(name).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
