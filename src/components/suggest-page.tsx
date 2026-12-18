"use client";

import { Link2 } from "lucide-react";
import { PublicFooter } from "@/components/public-footer";
import { AboutHeader } from "@/components/about-client";
import { VisitorForm } from "@/components/site-comments";
import { usePublicText } from "@/lib/i18n/context";

export function SuggestPage({ siteName }: { siteName: string }) {
  const t = usePublicText();
  return <>
  <main className="about-page suggest-page">
    <AboutHeader siteName={siteName} />
    <section className="suggest-card" aria-labelledby="suggest-title">
      <header className="suggest-intro">
        <span className="suggest-icon" aria-hidden="true"><Link2 size={23} /></span>
        <div>
          <h1 id="suggest-title">{t("推荐资源")}</h1>
          <p>{t("感谢您的分享。为防范黑客攻击，每个 IP 每小时最多提交 3 批。每批可推荐多个网站。")}</p>
        </div>
      </header>
      <VisitorForm endpoint="/api/v1/suggestions" suggestion />
    </section>
  </main>
  <PublicFooter siteName={siteName} />
  </>;
}
