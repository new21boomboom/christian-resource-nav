export function setupCategoryStrip(strip: HTMLElement) {
  const update = () => {
    strip.dataset.moreCategories = String(strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 2);
  };
  const active = strip.querySelector<HTMLElement>(".header-category.active");
  if (active) {
    const bounds = strip.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const padding = Number.parseFloat(getComputedStyle(strip).paddingRight);
    if (item.right > bounds.right - padding) {
      strip.scrollLeft += item.right - bounds.right + padding + 20;
    } else if (item.left < bounds.left + padding) {
      strip.scrollLeft += item.left - bounds.left - padding;
    }
  }
  update();
  strip.addEventListener("scroll", update, { passive: true });
  const resize = new ResizeObserver(update);
  resize.observe(strip);
  return () => {
    strip.removeEventListener("scroll", update);
    resize.disconnect();
  };
}
