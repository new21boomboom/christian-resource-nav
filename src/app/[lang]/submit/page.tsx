import { publicSubmission, publicPageMetadata, requiredLocale } from "@/lib/i18n/public-pages";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return publicPageMetadata(requiredLocale((await params).lang), "/submit");
}

export default async function SubmissionPage({ params }: { params: Promise<{ lang: string }> }) {
  requiredLocale((await params).lang);
  return publicSubmission();
}
