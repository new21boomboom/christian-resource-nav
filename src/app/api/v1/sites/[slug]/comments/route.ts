import { connection } from "next/server";
import { z } from "zod";
import { ApiError, assertSameOrigin, created, ok } from "@/lib/api";
import { commentResponse, commentVisitor, readCommentJson } from "@/lib/comment-http";
import { commentBodyLimit, commentNameLimit } from "@/lib/comment-types";
import { listPublicComments, submitComment } from "@/lib/repositories/comments";

const inputSchema = z.object({
  name: z.string().trim().min(1).max(commentNameLimit),
  body: z.string().trim().min(1).max(commentBodyLimit),
  contactWebsite: z.string().optional(),
  challengeToken: z.string().max(100),
  challengeAnswer: z.string().trim().regex(/^\d{6}$/),
});

type Context = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: Context) {
  await connection();
  return commentResponse(async () => {
    const { slug } = await context.params;
    return ok(await listPublicComments(slug, new URL(request.url).searchParams.get("cursor")));
  });
}

export async function POST(request: Request, context: Context) {
  return commentResponse(async () => {
    assertSameOrigin(request);
    const { slug } = await context.params;
    const input = inputSchema.parse(await readCommentJson(request));
    if (input.contactWebsite) throw new ApiError(400, "COMMENT_REJECTED", "无法提交这条留言");
    return created(await submitComment(slug, commentVisitor(request), input));
  });
}
