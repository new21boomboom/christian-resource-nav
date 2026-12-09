"use client";

import { useState, type FormEvent, type RefObject } from "react";
import { BookHeart, Search } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { usePublicText } from "@/lib/i18n/context";
import { BrandMark } from "@/components/brand-mark";
import { CategoryIcon } from "@/components/category-icon";
import type { Category } from "@/lib/types";

const rainbowCategoryColors = ["#ef6472", "#f39a45", "#dfb936", "#50b97b", "#45a7d5", "#6575d8", "#a263c7"] as const;

export function PublicHeader({
  name,
  initialSearchValue,
  searchInputRef,
  onSearchSubmit,
  categories,
  selectedCategory,
  onCategory,
}: {
  name: string;
  initialSearchValue: string;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onSearchSubmit: (value: string) => void;
  categories: Category[];
  selectedCategory: number;
  onCategory: (categoryId: number) => void;
}) {
  const t = usePublicText();
  const [searchValue, setSearchValue] = useState(initialSearchValue);
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit(searchValue);
  }

  return (
    <header className="public-header">
      <div className="header-illustration" aria-hidden="true">
        <span className="header-cloud header-cloud-one" />
        <span className="header-cloud header-cloud-two" />
        <span className="header-rainbow" />
        <span className="header-book"><BookHeart /></span>
        <span className="header-star header-star-one">✦</span>
        <span className="header-star header-star-two">✧</span>
      </div>
      <div className="header-inner">
        <BrandMark name={name} />
        <form className="header-search" onSubmit={submitSearch} role="search">
          <Search size={18} />
          <input
            ref={searchInputRef}
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            aria-label={t("搜索资源")}
          />
          <button type="submit">{t("搜索")}</button>
        </form>
        <LanguageSwitcher />
      </div>
      <nav className="header-categories" aria-label={t("资源分类")}>
        <div className="header-category-scroll">
          {categories.map((category, index) => (
            <button
              type="button"
              key={category.id}
              className={selectedCategory === category.id ? "header-category active" : "header-category"}
              onClick={() => onCategory(category.id)}
              aria-pressed={selectedCategory === category.id}
              style={{ "--category-color": rainbowCategoryColors[index % rainbowCategoryColors.length] } as React.CSSProperties}
            >
              <span><CategoryIcon name={category.icon} size={17} /></span>
              <strong>{t(category.name)}</strong>
              <small>{category.siteCount || 0}</small>
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
