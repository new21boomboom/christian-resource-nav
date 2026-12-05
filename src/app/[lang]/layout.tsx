import { PublicShell, publicShellMetadata } from "@/components/public-shell";
import { requiredLocale } from "@/lib/i18n/public-pages";
import "../globals.css";

export const metadata = publicShellMetadata;
export function generateStaticParams() { return [{ lang: "en" }, { lang: "zh-hant" }]; }

export default async function LocalizedRootLayout({ children, params }: LayoutProps<"/[lang]">) {
  return <PublicShell locale={requiredLocale((await params).lang)}>{children}</PublicShell>;
}
