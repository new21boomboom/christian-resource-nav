import { scope, suggestionVisitor } from "@/lib/repositories/suggestions";
import { connection } from "next/server";
import { ok } from "@/lib/api";
import { issueChallenge } from "@/lib/comment-challenge";
import { commentResponse, commentVisitor } from "@/lib/comment-http";
import { reserveChallenge } from "@/lib/repositories/comments";

export async function GET(request: Request) {
  await connection();
  return commentResponse(async () => {
    const visitor = suggestionVisitor(commentVisitor(request));
    await reserveChallenge(null, visitor);
    return ok(await issueChallenge(scope, visitor));
  });
}
