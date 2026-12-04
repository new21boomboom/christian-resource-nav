import { assertSameOrigin, handleRouteError, ok } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await clearSessionCookie();
    return ok({ loggedOut: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
