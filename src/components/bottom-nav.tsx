"use client";

import { ArrowUp, Grid2X2, Info, Search } from "lucide-react";
import Link from "next/link";

export function BottomNav({ onSearch, onCategories }: { onSearch?: () => void; onCategories?: () => void }) {
  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <nav className="bottom-nav" aria-label="移动端导航">
      <button type="button" onClick={scrollToTop} aria-label="回到页面顶部"><ArrowUp /><span>回到顶部</span></button>
      <button type="button" onClick={onCategories}><Grid2X2 /><span>分类</span></button>
      <button type="button" onClick={onSearch}><Search /><span>搜索</span></button>
      <Link href="/about"><Info /><span>关于</span></Link>
    </nav>
  );
}
