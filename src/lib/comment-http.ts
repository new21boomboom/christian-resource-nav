import { ApiError, handleRouteError } from "@/lib/api";
import { signCommentValue } from "@/lib/auth";

export async function commentResponse(action: () => Response | Promise<Response>) {
  let response: Response;
  try {
    response = await action();
  } catch (error) {
    response = handleRouteError(error);
    const details = error instanceof ApiError ? error.details as { retryAfter?: number } | null : null;
    if (response.status === 429 && details?.retryAfter) response.headers.set("Retry-After", String(details.retryAfter));
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  return response;
}

export function commentVisitor(request: Request) {
  const ip = request.headers.get("x-aifamily-visitor-ip");
  if (!ip) throw new ApiError(503, "VISITOR_UNAVAILABLE", "暂时无法验证访客，请稍后再试");
  return signCommentValue("ip", ip);
}

export async function readCommentJson(request: Request): Promise<unknown> {
  const limit = 8192;
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") throw new ApiError(415, "JSON_REQUIRED", "请使用 JSON 提交留言");
  if (Number(request.headers.get("content-length")) > limit) {
    throw new ApiError(413, "COMMENT_TOO_LARGE", "提交内容过长");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "INVALID_JSON", "请填写留言内容");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) throw new ApiError(413, "COMMENT_TOO_LARGE", "提交内容过长");
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "INVALID_JSON", "提交内容不是有效的 JSON");
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}
