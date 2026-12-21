"use client";

import { BrandMark } from "@/components/brand-mark";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { catalogIntro } from "@/lib/i18n/messages";

export function PublicFooter({ siteName }: { siteName: string }) {
  const locale = useLocale();
  const t = usePublicText();

  return (
    <footer className="public-footer">
      <div>
        <BrandMark name={siteName} compact />
        <p className="footer-copy">{t(catalogIntro)}</p>
      </div>
      <div>
        <a href={localePath("/about", locale)}>{t("关于本站")}</a>
        <a href={localePath("/faith-statement", locale)}>{t("信仰声明")}</a>
        <a href={localePath("/submit", locale)}>{t("投稿")}</a>
      </div>
    </footer>
  );
}
