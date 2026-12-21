import { defaultLocale } from "@/lib/i18n/locales";
import { publicHome, publicPageMetadata } from "@/lib/i18n/public-pages";

export const instant = false;
export const generateMetadata = () => publicPageMetadata(defaultLocale, "/");
export default async function HomePage({ searchParams }: PageProps<"/">) {
  return publicHome(await searchParams, defaultLocale);
}
