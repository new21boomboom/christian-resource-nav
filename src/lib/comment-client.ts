export class CommentRequestError extends Error {
  constructor(public code: string, message: string, public retryAfter?: number) {
    super(message);
  }
}

export async function commentApi<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) {
    throw new CommentRequestError(payload?.error?.code ?? "REQUEST_FAILED", payload?.error?.message ?? "暂时无法完成，请稍后再试", payload?.error?.details?.retryAfter);
  }
  return payload.data;
}
