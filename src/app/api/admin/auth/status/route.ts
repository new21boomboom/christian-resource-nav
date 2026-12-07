import { getSession, hasAdmin } from "@/lib/auth";
import { handleRouteError, ok } from "@/lib/api";

export async function GET() {
  try {
    const session = await getSession();
    return ok({ initialized: session !== null || await hasAdmin(), authenticated: Boolean(session), username: session?.username ?? null });
  } catch (error) {
    return handleRouteError(error);
  }
}
