"use client";

import { ArrowUp, Filter, Info, Search } from "lucide-react";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import Link from "next/link";
import type { MouseEventHandler } from "react";

export function BottomNav({ onSearch, onFilters, filtersOpen }: {
  onSearch: () => void;
  onFilters: MouseEventHandler<HTMLButtonElement>;
  filtersOpen: boolean;
}) {
  const locale = useLocale();
  const t = usePublicText();
  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <nav className="bottom-nav" aria-label={t("移动端导航")}>
      <button type="button" onClick={scrollToTop} aria-label={t("回到页面顶部")}><ArrowUp /><span>{t("回到顶部")}</span></button>
      <button type="button" onClick={onFilters} aria-haspopup="dialog" aria-controls="mobile-filters" aria-expanded={filtersOpen}><Filter aria-hidden="true" /><span>{t("筛选")}</span></button>
      <button type="button" onClick={onSearch}><Search /><span>{t("搜索")}</span></button>
      <Link href={localePath("/about", locale)}><Info /><span>{t("关于")}</span></Link>
    </nav>
  );
}
