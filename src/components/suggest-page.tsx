"use client";

import { AboutHeader } from "@/components/about-client";
import { VisitorForm } from "@/components/site-comments";
import { usePublicText } from "@/lib/i18n/context";

export function SuggestPage({ siteName }: { siteName: string }) {
  const t = usePublicText();
  return <main className="about-page suggest-page">
    <AboutHeader siteName={siteName} />
    <section className="site-comments" aria-labelledby="suggest-title">
      <h1 id="suggest-title">{t("推荐资源")}</h1>
      <p>{t("每个 IP 每小时最多提交 3 批。每批可推荐多个网站，只需验证一次。")}</p>
      <VisitorForm endpoint="/api/v1/suggestions" suggestion />
    </section>
  </main>;
}
