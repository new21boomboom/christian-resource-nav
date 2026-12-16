"use client";

import { Globe2 } from "lucide-react";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { detailCatalogPath } from "@/lib/catalog-history";
import { languageNames, locales, switchLanguageHref, type Locale } from "@/lib/i18n/locales";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = usePublicText();
  return <label className="language-switcher">
    <Globe2 size={17} aria-hidden="true" />
    <select aria-label={t("语言切换")} value={locale} onChange={(event) => {
      const next = event.target.value as Locale;
      if (!locales.includes(next) || next === locale) return;
      const current = new URL(window.location.href);
      const from = detailCatalogPath();
      if (from?.includes("?")) current.searchParams.set("from", from);
      window.location.assign(switchLanguageHref(current, next));
    }}>
      {locales.map((option) => <option key={option} value={option} lang={option}>{languageNames[option]}</option>)}
    </select>
  </label>;
}
