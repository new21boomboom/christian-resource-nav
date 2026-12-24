// Pre-render the expensive React markup at build time. Cron only selects fragments.
export function catalogTemplate(html, source, candidates, renderCard) {
  const grid = '<div class="card-grid">';
  const gridStart = html.indexOf(grid);
  const gridEnd = html.indexOf("</footer></a></div>", gridStart + grid.length);
  if (gridStart < 0 || gridEnd < 0) throw new Error("Missing catalog grid boundaries");
  const start = gridStart + grid.length;
  const end = gridEnd + "</footer></a>".length;
  const initial = structuredClone(source);
  const { locale } = initial;
  const category = initial.page.kind === "category";
  const dataTag = '<script type="application/json" id="page-data">';
  const dataStart = category ? html.length : html.indexOf(dataTag, end) + dataTag.length;
  const dataEnd = category ? html.length : html.indexOf("</script>", dataStart);
  if (!category && (dataStart < dataTag.length || dataEnd < dataStart)) throw new Error("Missing hydration data");
  const list = initial.page.kind === "home" ? initial.snapshot.results : initial.page;
  const count = list.sites.length;
  list.sites = [];
  const cards = {};
  for (const site of candidates) {
    const card = renderCard({ ...site, featured: false }, locale);
    const footer = card.indexOf('<footer class="site-card-footer">');
    if (footer < 0) throw new Error("Missing card footer");
    cards[site.slug] = card.slice(0, footer);
  }
  const sample = renderCard({ ...candidates[0], featured: true }, locale);
  const ribbon = sample.match(/<span class="featured-ribbon">.*?<\/span>/)?.[0];
  if (!ribbon) throw new Error("Missing featured ribbon");
  const footers = {};
  for (const healthStatus of ["UP", "DOWN", "UNKNOWN", "RETRY"]) {
    for (const mainlandAccessStatus of ["ACCESSIBLE", "PARTIAL", "INACCESSIBLE", "UNTESTED", "RETRY", "INCONCLUSIVE"]) {
      const pending = ["RETRY", "INCONCLUSIVE"].includes(mainlandAccessStatus);
      const sample = renderCard({ ...candidates[0],
        healthStatus: healthStatus === "RETRY" ? "UNKNOWN" : healthStatus,
        healthCheckedAt: healthStatus === "RETRY" ? "2000-01-01T00:00:00Z" : null, healthLastSuccessAt: null,
        mainlandAccessStatus: pending ? "UNTESTED" : mainlandAccessStatus,
        mainlandPending: pending ? mainlandAccessStatus : null }, locale);
      footers[healthStatus + mainlandAccessStatus] = sample.slice(sample.indexOf('<footer class="site-card-footer">'));
    }
  }
  return { before: html.slice(0, start), after: html.slice(end, dataStart), tail: html.slice(dataEnd),
    initial, count, cards, ribbon, footers };
}
