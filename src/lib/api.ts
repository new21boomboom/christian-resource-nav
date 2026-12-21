import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { ApiError } from "@/lib/api-error";
export { ApiError } from "@/lib/api-error";

export function ok<T>(data: T, meta?: Record<string, unknown>) {
  return NextResponse.json({ ok: true, data, ...(meta ? { meta } : {}) });
}

export function serializedOk(dataJson: string, meta?: Record<string, number>) {
  const metadata = meta ? `,"meta":${JSON.stringify(meta)}` : "";
  return new Response(`{"ok":true,"data":${dataJson}${metadata}}`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function publicCachedOk<T>(data: T, edgeSeconds: number, meta?: Record<string, unknown>) {
  const response = ok(data, meta);
  response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  response.headers.set("Cloudflare-CDN-Cache-Control", `public, max-age=${edgeSeconds}`);
  return response;
}

export function created<T>(data: T) {
  return NextResponse.json({ ok: true, data }, { status: 201 });
}

export function fail(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  return NextResponse.json(
    { ok: false, error: { code, message, ...(details ? { details } : {}) } },
    { status },
  );
}

export function handleRouteError(error: unknown) {
  unstable_rethrow(error);
  if (error instanceof ApiError) {
    return fail(error.status, error.code, error.message, error.details);
  }
  if (error instanceof Error && error.name === "ZodError") {
    return fail(400, "VALIDATION_ERROR", "提交的数据不符合要求", error);
  }
  console.error(error);
  return fail(500, "INTERNAL_ERROR", "服务器处理请求时发生错误");
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "请求内容不是有效的 JSON");
  }
}

export async function readSmallJson(request: Request, limit: number): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > limit) {
    throw new ApiError(413, "BODY_TOO_LARGE", "提交内容过长");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "INVALID_JSON", "缺少 JSON 内容");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) throw new ApiError(413, "BODY_TOO_LARGE", "提交内容过长");
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "INVALID_JSON", "请求内容不是有效的 JSON");
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const originUrl = new URL(origin);
  const expectedHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    new URL(request.url).host;
  if (expectedHost !== originUrl.host) {
    throw new ApiError(403, "ORIGIN_MISMATCH", "请求来源不被允许");
  }
}
