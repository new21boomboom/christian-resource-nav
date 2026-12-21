import { publicHome, publicPageMetadata, requiredLocale } from "@/lib/i18n/public-pages";

export const instant = false;
export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  return publicPageMetadata(requiredLocale((await params).lang), "/");
}
export default async function HomePage({ params, searchParams }: PageProps<"/[lang]">) {
  const [{ lang }, query] = await Promise.all([params, searchParams]);
  return publicHome(query, requiredLocale(lang));
}
