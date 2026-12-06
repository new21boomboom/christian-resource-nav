import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { LocaleProvider } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/locales";
import { defaultSiteName } from "@/lib/constants";

export const publicShellMetadata: Metadata = {
  title: defaultSiteName,
  description: "收录圣经、课程、教会、院校、软件与媒体资源的轻量导航。",
  icons: {
    icon: [{ url: "/brand/gracemap-folded-map-favicon.png", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/brand/gracemap-folded-map-apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export function PublicShell({ children, locale }: { children: ReactNode; locale: Locale }) {
  return <html lang={locale} data-scroll-behavior="smooth">
    <body><LocaleProvider value={locale}><Suspense fallback={null}>{children}</Suspense></LocaleProvider></body>
  </html>;
}
