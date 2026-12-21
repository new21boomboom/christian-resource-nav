import { switchLanguageHref, locales, type Locale } from "@/lib/i18n/locales";
import { setupCategoryStrip } from "@/lib/category-strip";

// The category grid is already complete HTML. Enhance it without hydrating React.
const locale = document.documentElement.lang;
const language = document.querySelector<HTMLSelectElement>(".language-switcher select");
language?.addEventListener("change", () => {
  const next = language.value as Locale;
  if (locales.includes(next) && next !== locale) location.assign(switchLanguageHref(new URL(location.href), next));
});
window.addEventListener("pageshow", () => { if (language) language.value = locale; });

for (const image of document.querySelectorAll<HTMLImageElement>(".resource-logo img")) {
  const fallback = () => {
    const logo = image.parentElement;
    if (!logo) return;
    const name = logo.closest(".site-card")?.querySelector("h3")?.textContent?.trim();
    const span = document.createElement("span");
    span.textContent = Array.from(name || "?")[0];
    logo.dataset.fallback = "true";
    logo.replaceChildren(span);
  };
  if (image.complete && !image.naturalWidth) fallback();
  else image.addEventListener("error", fallback, { once: true });
}

const categoryStrip = document.querySelector<HTMLElement>(".header-category-scroll");
if (categoryStrip) setupCategoryStrip(categoryStrip);

// Filter the rendered snapshot in place, preserving the server's curated order.
const panel = document.querySelector<HTMLElement>(".filter-panel-inner")!;
const desktop = document.querySelector<HTMLElement>(".desktop-filters")!;
const drawer = document.querySelector<HTMLDialogElement>("#mobile-filters")!;
const trigger = document.querySelector<HTMLButtonElement>(".mobile-filter-button")!;
const filterButtons = document.querySelectorAll<HTMLButtonElement>('button[aria-controls="mobile-filters"]');
let opener: HTMLButtonElement;
const mobile = matchMedia("(max-width: 760px)");
function placePanel() {
  if (!mobile.matches) drawer.close();
  (mobile.matches ? drawer.querySelector(".filter-drawer-content")! : desktop).append(panel);
}
placePanel();
mobile.addEventListener("change", placePanel);
for (const button of filterButtons) button.onclick = () => {
  opener = button;
  drawer.showModal();
  filterButtons.forEach(item => item.setAttribute("aria-expanded", "true"));
};
drawer.querySelector("button")!.onclick = () => drawer.close();
drawer.onclose = () => {
  filterButtons.forEach(item => item.setAttribute("aria-expanded", "false"));
  if (mobile.matches) opener?.focus({ preventScroll: true });
};
document.querySelector<HTMLButtonElement>("[data-scroll-top]")!.onclick = () => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
};
document.querySelector<HTMLButtonElement>("[data-focus-search]")!.onclick = () => {
  const search = document.querySelector<HTMLInputElement>('.header-search input[name="q"]');
  search?.focus({ preventScroll: true });
  search?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};

const cards = Array.from(document.querySelectorAll<HTMLElement>(".site-card"), card => ({
  card,
  tags: new Set(card.querySelector<HTMLElement>("[data-tags]")!.dataset.tags!.split(",")),
  access: card.querySelector<HTMLElement>(".mainland-access-dot")?.dataset.access ?? "OTHER",
}));
const statusLabel = document.querySelector<HTMLElement>(".category-tools [role=status]")!;
const expand = panel.querySelector<HTMLButtonElement>(".expand-filters")!;
const clear = panel.querySelector<HTMLButtonElement>(".clear-filters")!;
const extra = document.getElementById("extra-tags")!;
const rows = Array.from(panel.querySelectorAll<HTMLElement>(".filter-group"));
const params = new URLSearchParams(location.search);
const sort = document.querySelector<HTMLSelectElement>(".category-tools select")!;
const grid = document.querySelector<HTMLElement>(".card-grid")!;
const [newest, checked, nameOrder] = sort.dataset.orders!.split(";").map(order => order.split(",").map(Number));
const orders = new Map([["newest", newest], ["checked", checked], ["name", nameOrder]]);
function applyOrder(value: string) {
  const order = orders.get(value);
  sort.value = order ? value : "curated";
  grid.append(...(order ? order.map(i => cards[i].card) : cards.map(item => item.card)));
}
const requestedSort = params.get("sort");
if (requestedSort && orders.has(requestedSort)) applyOrder(requestedSort);
sort.onchange = () => {
  applyOrder(sort.value);
  const url = new URL(location.href);
  if (sort.value === "curated") url.searchParams.delete("sort");
  else url.searchParams.set("sort", sort.value);
  history.replaceState(history.state, "", url);
};
const tags = new Set((params.get("tags") ?? "").split(",").filter(Boolean));
let access = params.get("mainlandAccess");
if (!Array.from(panel.querySelectorAll<HTMLElement>("[data-mainland]")).some(b => b.dataset.mainland === access)) access = null;
let expanded = params.get("more") === "1" ||
  Array.from(extra.querySelectorAll<HTMLElement>("[data-tag]")).some(b => tags.has(b.dataset.tag!));

function applyFilters(updateUrl: boolean) {
  const groups: string[][] = [];
  for (const row of rows) {
    const selected: string[] = [];
    for (const chip of row.querySelectorAll<HTMLElement>(".chip")) {
      const {tag, mainland} = chip.dataset;
      const active = tag ? tags.has(tag) : mainland === access;
      if (active && tag) selected.push(tag);
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    }
    if (selected.length) groups.push(selected);
  }
  let count = 0;
  for (const item of cards) {
    item.card.hidden = (access === "OTHER" ? item.access === "ACCESSIBLE" : Boolean(access && access !== item.access)) ||
      !groups.every(group => group.some(tag => item.tags.has(tag)));
    if (!item.card.hidden) count++;
  }
  const number = statusLabel.querySelector("strong")!;
  number.textContent = String(count);
  statusLabel.replaceChildren(number, " " + (count === 1 ? statusLabel.dataset.singular : statusLabel.dataset.plural));
  clear.hidden = trigger.querySelector("span")!.hidden = !groups.length && !access;
  extra.hidden = !expanded;
  expand.setAttribute("aria-expanded", String(expanded));
  expand.textContent = (expanded ? expand.dataset.less : expand.dataset.more)!;
  if (updateUrl) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({tags: groups.flat().join(","), mainlandAccess: access, more: expanded ? "1" : ""})) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state, "", url);
  }
}
panel.addEventListener("click", event => {
  const button = (event.target as Element).closest("button");
  if (!button) return;
  const { tag, mainland } = button.dataset;
  if (button === clear) {
    tags.clear();
    access = null;
  } else if (button === expand) expanded = !expanded;
  else if (mainland) access = access === mainland ? null : mainland;
  else if (tag) {
    if (tags.has(tag)) tags.delete(tag);
    else {
      button.closest('[data-single="true"]')?.querySelectorAll<HTMLElement>("[data-tag]").forEach(b => tags.delete(b.dataset.tag!));
      tags.add(tag);
    }
  }
  applyFilters(true);
});
applyFilters(false);
