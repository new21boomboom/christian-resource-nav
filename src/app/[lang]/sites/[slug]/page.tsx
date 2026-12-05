import { publicDetail, publicPageMetadata, requiredLocale } from "@/lib/i18n/public-pages";

export const instant = false;
export async function generateMetadata({ params }: PageProps<"/[lang]/sites/[slug]">) {
  const { lang, slug } = await params;
  return publicPageMetadata(requiredLocale(lang), `/sites/${encodeURIComponent(slug)}`, slug);
}
export default async function SitePage({ params, searchParams }: PageProps<"/[lang]/sites/[slug]">) {
  const [{ lang, slug }, query] = await Promise.all([params, searchParams]);
  return publicDetail(slug, query, requiredLocale(lang));
}
