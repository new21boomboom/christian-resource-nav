import { getUpload } from "@/lib/uploads";
import { safeFileName } from "@/lib/utils";

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  if (safeFileName(name) !== name) return new Response("Not found", { status: 404 });
  return getUpload(name);
}
