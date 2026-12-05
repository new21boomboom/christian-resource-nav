import { PublicShell, publicShellMetadata } from "@/components/public-shell";
import { defaultLocale } from "@/lib/i18n/locales";
import "../globals.css";

export const metadata = publicShellMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <PublicShell locale={defaultLocale}>{children}</PublicShell>;
}
