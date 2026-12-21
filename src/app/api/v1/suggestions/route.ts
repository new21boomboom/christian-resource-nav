import { z } from "zod";
import { ApiError, assertSameOrigin, created } from "@/lib/api";
import { commentResponse, commentVisitor, readCommentJson } from "@/lib/comment-http";
import { submitSuggestion, suggestionVisitor } from "@/lib/repositories/suggestions";

const resource = z.object({
  name: z.string().trim().min(1).max(80),
  url: z.string().trim().max(1024).url().refine(value => {
    const url = URL.parse(value);
    return !!url && ["https:", "http:"].includes(url.protocol) && !url.username && !url.password && url.hostname.includes(".");
  }).transform(value => new URL(value).href),
  body: z.string().trim().min(1).max(500),
});
const verification = z.object({
  contactWebsite: z.string().optional(),
  challengeToken: z.string().max(100),
  challengeAnswer: z.string().trim().regex(/^\d{6}$/),
});

// Keep single-site requests from already open pages working.
const schema = z.union([
  verification.extend({ items: z.array(resource).min(1) }),
  verification.extend(resource.shape).transform(({name,url,body,...rest}) => ({ ...rest, items: [{name,url,body}] })),
]);

export async function POST(request: Request) {
  return commentResponse(async () => {
    assertSameOrigin(request);
    const input = schema.parse(await readCommentJson(request, 32768));
    if (input.contactWebsite) throw new ApiError(400, "REJECTED", "无法提交投稿");
    return created(await submitSuggestion(suggestionVisitor(commentVisitor(request)), input));
  });
}
