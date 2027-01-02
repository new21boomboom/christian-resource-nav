(() => {
  const page = document.currentScript?.dataset;
  if (!page || !window.crypto?.randomUUID || navigator.webdriver) return;
  const endpoint = "/api/analytics/collect";
  const searchKey = "gracemap-search";
  const journeyKey = "gracemap-journey";
  const lifetime = 30 * 60_000;
  const take = (key, matches) => {
    try {
      const item = JSON.parse(sessionStorage.getItem(key));
      if (item && item.at + lifetime > Date.now() && matches(item)) {
        sessionStorage.removeItem(key);
        return item;
      }
    } catch { /* Storage may be disabled. */ }
  };
  const remember = (key, value) => {
    try { sessionStorage.setItem(key, JSON.stringify({ ...value, at: Date.now() })); } catch { /* Optional attribution. */ }
  };
  const visible = () => document.visibilityState === "visible" && !document.prerendering;
  let view = "";
  let search = "";
  let queue = [];
  let timer;
  let engaged = false;
  let shownAt = 0;
  const logo = document.querySelector(".detail-logo img");
  function confirm() {
    if (engaged || !view) return;
    engaged = true;
    const pending = queue.find(row => row.id === view);
    if (pending) pending.engaged = true;
    else add("engage");
  }
  function interact(event) {
    if (event.isTrusted && !engaged && visible()) {
      recordView();
      confirm();
    }
  }
  // A passive reader can leave without clicking. Don't count time in background tabs.
  function leave() {
    if (shownAt && performance.now() - shownAt >= 10000 &&
        (page.page !== "detail" || logo?.naturalWidth || document.querySelector(".detail-content img")?.naturalWidth)) confirm();
    shownAt = 0;
    flush();
  }
  const add = (kind, fields = {}) => {
    const id = crypto.randomUUID();
    queue.push({ id, kind, view, ...fields });
    if (!timer) timer = setTimeout(flush, 1000);
    return id;
  };
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!queue.length) return;
    const batch = queue.splice(0, 8);
    for (const row of batch) {
      if (row.kind === "view" && !row.engaged && logo?.complete && !logo.naturalWidth && document.readyState === "complete") {
        row.missingLogo = true;
      }
    }
    const body = JSON.stringify(batch);
    try {
      if (!navigator.sendBeacon?.(endpoint, new Blob([body], { type: "application/json" }))) {
        fetch(endpoint, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
      }
    } catch { /* Statistics are best-effort. */ }
    if (queue.length) flush();
  }
  function recordView() {
    if (!visible()) return;
    if (!shownAt) shownAt = performance.now();
    if (view) return;
    engaged = false;
    let from = "";
    let host = "";
    try {
      const url = new URL(document.referrer);
      if (url.origin === location.origin) from = url.pathname;
      else if (url.protocol === "https:" || url.protocol === "http:") host = url.hostname;
    } catch { /* No referrer. */ }
    const path = location.pathname;
    const journey = page.page === "detail" ? take(journeyKey, (item) => item.path === path) : null;
    view = add("view", { page: page.page, lang: document.documentElement.lang, path, from, host, prior: journey?.view, search: journey?.search });
    // A freshly dispatched pageview is flushed with a quick click or pagehide.
  }
  function recordSearch() {
    if (!visible() || page.page !== "home") return;
    const result = document.querySelector("[data-grace-search-count]")?.dataset;
    const count = result?.graceSearchCount;
    const term = new URLSearchParams(location.search).get("q");
    if (!term || result?.graceSearchQuery !== term || count === undefined || !/^\d+$/.test(count)) return;
    const submitted = take(searchKey, (item) => item.term === term);
    if (!submitted) return;
    recordView();
    search = add("search", { term: term.length <= 80 ? term : "", empty: count === "0" });
  }
  document.addEventListener("submit", (event) => {
    if (!event.isTrusted || !(event.target instanceof HTMLFormElement) || !event.target.matches(".header-search")) return;
    const term = String(new FormData(event.target).get("q") ?? "").trim();
    search = "";
    if (!term || term.length > 1024) return;
    remember(searchKey, { term });
    setTimeout(recordSearch, 0);
  }, true);
  const followed = (event) => {
    if (!event.isTrusted || !visible() || (event.type === "auxclick" && event.button !== 1)) return;
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    recordView();
    if (link.classList.contains("site-card") && link.origin === location.origin) {
      const q = new URLSearchParams(location.search).get("q");
      remember(journeyKey, { path: link.pathname, view, search: q ? search : "" });
      flush();
    }
    const kind = link.dataset.graceOut;
    if (kind && page.page === "detail") {
      add("out", { link: kind });
      flush();
    }
  };
  for (const name of ["pointerdown", "touchstart", "wheel", "keydown", "click", "auxclick"]) {
    document.addEventListener(name, interact, { capture: true, passive: true });
  }
  document.addEventListener("click", followed, true);
  document.addEventListener("auxclick", followed, true);
  if (page.page === "home") {
    const main = document.querySelector(".catalog-shell");
    if (main) new MutationObserver(recordSearch).observe(main, { attributes: true, attributeFilter: ["data-grace-search-count", "data-grace-search-query"] });
  }
  document.addEventListener("visibilitychange", () => {
    if (visible()) { recordView(); recordSearch(); }
    else leave();
  });
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) { view = ""; search = ""; recordView(); }
  });
  recordView();
  recordSearch();
})();
