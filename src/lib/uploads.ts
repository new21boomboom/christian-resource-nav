import type { R2Bucket } from "@cloudflare/workers-types";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { workerEnv } from "@/lib/data";

const mimeTypes: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".ico": "image/x-icon",
};

function uploadsDirectory() {
  return path.resolve(process.env.DATA_DIR ?? "data", "uploads");
}

function contentType(name: string) {
  return mimeTypes[path.extname(name).toLowerCase()] || "application/octet-stream";
}

function bucket() {
  const env = workerEnv() as { UPLOADS: R2Bucket } | null;
  return env ? env.UPLOADS : null;
}

export async function saveUpload(name: string, body: ArrayBuffer) {
  const storage = bucket();
  if (storage) {
    await storage.put(name, body, { httpMetadata: { contentType: contentType(name) } });
    return;
  }
  const directory = uploadsDirectory();
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), Buffer.from(body));
}

export async function getUpload(name: string): Promise<Response> {
  const headers = {
    "Content-Type": contentType(name), "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  const storage = bucket();
  if (storage) {
    const object = await storage.get(name);
    return object ? new Response(object.body as ReadableStream, { headers }) : new Response("Not found", { status: 404 });
  }
  try {
    return new Response(await readFile(path.join(uploadsDirectory(), name)), { headers });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return new Response("Not found", { status: 404 });
  }
}
