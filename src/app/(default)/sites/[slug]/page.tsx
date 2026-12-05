import { defaultLocale } from "@/lib/i18n/locales";
import { publicDetail, publicPageMetadata } from "@/lib/i18n/public-pages";

export const instant = false;
export async function generateMetadata({ params }: PageProps<"/sites/[slug]">) {
  const { slug } = await params;
  return publicPageMetadata(defaultLocale, `/sites/${encodeURIComponent(slug)}`, slug);
}
export default async function SitePage({ params, searchParams }: PageProps<"/sites/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return publicDetail(slug, query, defaultLocale);
}
