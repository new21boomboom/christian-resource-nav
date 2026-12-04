import { connection } from "next/server";
import { ok } from "@/lib/api";
import { issueChallenge } from "@/lib/comment-challenge";
import { commentResponse, commentVisitor } from "@/lib/comment-http";
import { reserveChallenge } from "@/lib/repositories/comments";

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  await connection();
  return commentResponse(async () => {
    const { slug } = await context.params;
    const visitor = commentVisitor(request);
    await reserveChallenge(slug, visitor);
    return ok(await issueChallenge(slug, visitor));
  });
}
