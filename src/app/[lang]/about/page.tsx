import { publicAbout, publicPageMetadata, requiredLocale } from "@/lib/i18n/public-pages";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  return publicPageMetadata(requiredLocale((await params).lang), "/about");
}
export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  requiredLocale((await params).lang);
  return publicAbout();
}
