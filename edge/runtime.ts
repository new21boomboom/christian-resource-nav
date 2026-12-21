import { AsyncLocalStorage } from "node:async_hooks";
import type { WorkerEnv } from "@/lib/worker-handler";

interface RequestState {
  request: Request;
  env: WorkerEnv;
  cookies: string[];
}

const state = new AsyncLocalStorage<RequestState>();

function currentRequest() {
  const context = state.getStore();
  if (!context) throw new Error("Worker request context is unavailable");
  return context;
}

export function getCloudflareContext() {
  return { env: currentRequest().env };
}

export async function inRequest(request: Request, env: WorkerEnv, action: () => Promise<Response>) {
  const context: RequestState = { request, env, cookies: [] };
  const response = await state.run(context, action);
  for (const cookie of context.cookies) response.headers.append("Set-Cookie", cookie);
  return response;
}

interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: string;
  path?: string;
  maxAge?: number;
}

export async function cookies() {
  const context = currentRequest();
  return {
    get(name: string) {
      for (const entry of (context.request.headers.get("Cookie") ?? "").split(";")) {
        const separator = entry.indexOf("=");
        if (separator > 0 && entry.slice(0, separator).trim() === name) {
          return { value: entry.slice(separator + 1).trim() };
        }
      }
    },
    set(name: string, value: string, options: CookieOptions) {
      const fields = [`${name}=${encodeURIComponent(value)}`];
      if (options.path) fields.push(`Path=${options.path}`);
      if (options.maxAge !== undefined) fields.push(`Max-Age=${options.maxAge}`);
      if (options.sameSite) fields.push(`SameSite=${options.sameSite}`);
      if (options.httpOnly) fields.push("HttpOnly");
      if (options.secure) fields.push("Secure");
      context.cookies.push(fields.join("; "));
    },
  };
}

// The shared Next route handlers also run in a request-scoped Worker.
export const NextResponse = Response;
export const connection = async () => {};
export const unstable_rethrow = () => {};
export { usePathname, useSearchParams, useRouter } from "./navigation";
export const notFound = () => { throw new Error("NOT_FOUND"); };
export const redirect = (url: string) => { window.location.replace(url); };
