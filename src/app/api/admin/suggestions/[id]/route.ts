import { z } from "zod";
import { adminRoute } from "@/lib/admin-route";
import { ok, parseJson } from "@/lib/api";
import { commentResponse } from "@/lib/comment-http";
import { reviewSuggestion } from "@/lib/repositories/suggestions";

const reviewSchema = z.object({ action: z.enum(["approve", "reject"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return commentResponse(() => adminRoute(request, async () => {
    const { id } = await context.params;
    const { action } = reviewSchema.parse(await parseJson(request));
    return ok(await reviewSuggestion(z.string().regex(/^[1-9]\d{0,14}$/).transform(Number).parse(id), action));
  }, { mutate: true }));
}
