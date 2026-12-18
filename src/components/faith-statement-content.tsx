"use client";

import { PublicFooter } from "@/components/public-footer";
import { AboutHeader } from "@/components/about-client";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { faithStatements } from "@/lib/i18n/faith-statement";

export function FaithStatementContent({ siteName }: { siteName: string }) {
  const locale = useLocale();
  const t = usePublicText();
  const { introduction, beliefs } = faithStatements[locale];

  return (
    <>
    <main className="about-page">
      <AboutHeader siteName={siteName} />
      <section className="about-hero">
        <h1>{t("信仰声明")}</h1>
        <p>{introduction}</p>
      </section>
      <div className="faith-beliefs">
        {beliefs.map(({ title, text, references }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <p className="faith-references">{references}</p>
          </section>
        ))}
      </div>
    </main>
    <PublicFooter siteName={siteName} />
    </>
  );
}
