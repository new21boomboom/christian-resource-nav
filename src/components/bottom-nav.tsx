"use client";

import { ArrowUp, Filter, Info, Search } from "lucide-react";
import Link from "next/link";
import type { MouseEventHandler } from "react";

export function BottomNav({ onSearch, onFilters, filtersOpen }: {
  onSearch: () => void;
  onFilters: MouseEventHandler<HTMLButtonElement>;
  filtersOpen: boolean;
}) {
  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <nav className="bottom-nav" aria-label="移动端导航">
      <button type="button" onClick={scrollToTop} aria-label="回到页面顶部"><ArrowUp /><span>回到顶部</span></button>
      <button type="button" onClick={onFilters} aria-haspopup="dialog" aria-controls="mobile-filters" aria-expanded={filtersOpen}><Filter aria-hidden="true" /><span>筛选</span></button>
      <button type="button" onClick={onSearch}><Search /><span>搜索</span></button>
      <Link href="/about"><Info /><span>关于</span></Link>
    </nav>
  );
}
