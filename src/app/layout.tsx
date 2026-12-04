import type { Metadata } from "next";
import { Suspense } from "react";
import { defaultSiteName } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: defaultSiteName,
  description: "收录圣经、课程、教会、院校、软件与媒体资源的轻量导航。",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [
      { url: "/brand/aifamily-apple-touch-icon.png?v=3", type: "image/png", sizes: "180x180" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>
        <Suspense fallback={null}>{children}</Suspense>
      </body>
    </html>
  );
}
