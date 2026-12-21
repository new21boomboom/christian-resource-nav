import { publicFaithStatement, publicPageMetadata, requiredLocale } from "@/lib/i18n/public-pages";

export async function generateMetadata({ params }: PageProps<"/[lang]/faith-statement">) {
  return publicPageMetadata(requiredLocale((await params).lang), "/faith-statement");
}

export default async function FaithStatementPage({ params }: PageProps<"/[lang]/faith-statement">) {
  requiredLocale((await params).lang);
  return publicFaithStatement();
}
