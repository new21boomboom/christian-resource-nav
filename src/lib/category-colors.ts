import type { CSSProperties } from "react";
import type { Category } from "./types";

// Pair each navigation ball with an existing accent in the same hue.
const colors = [
  ["#ef6472", "#ef6472"], ["#f39a45", "#f48b62"], ["#dfb936", "#e0aa38"],
  ["#50b97b", "#59b978"], ["#45a7d5", "#35b8ca"], ["#6575d8", "#6575d8"],
  ["#a263c7", "#a263c7"],
] as const;

export function categoryColors(index: number) {
  return colors[index % colors.length];
}

export function catalogStyle(brand: string, categories: Category[]): CSSProperties {
  const style: Record<string, string> = { "--brand": brand };
  categories.forEach(({ id }, index) => { style[`--cat-${id}`] = categoryColors(index)[1]; });
  return style;
}

export function categoryAccent({ id, color }: Pick<Category, "id" | "color">) {
  return `var(--cat-${id}, ${color})`;
}
