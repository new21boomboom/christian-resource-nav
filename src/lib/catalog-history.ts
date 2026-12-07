import type { SiteCardData } from "./types";

export type CatalogResults = { requestKey: string; sites: SiteCardData[]; total: number; page: number; error: string };

type CatalogVisit = {
  id: number;
  catalogUrl: string;
  detailUrl: string;
  results: CatalogResults;
  scrollY: number;
  awaitingDetail: boolean;
};

// Retain only the last list this tab opened a resource from.
let visit: CatalogVisit | undefined;
const catalogStorageKey = "aifamily:catalog-visit";

function storedVisit() {
  if (!visit) {
    try {
      const value = window.sessionStorage.getItem(catalogStorageKey);
      if (value) visit = JSON.parse(value) as CatalogVisit;
    } catch { /* The navigation still works without tab storage. */ }
  }
  return visit;
}

function markCurrentEntry(id: number) {
  window.history.replaceState({ ...window.history.state, catalogVisitId: id }, "");
}

export function rememberCatalog(detailHref: string, results: CatalogResults) {
  visit = {
    id: performance.timeOrigin + performance.now(),
    catalogUrl: window.location.href,
    detailUrl: new URL(detailHref, window.location.href).href,
    results,
    scrollY: window.scrollY,
    awaitingDetail: true,
  };
  markCurrentEntry(visit.id);
  try { window.sessionStorage.setItem(catalogStorageKey, JSON.stringify(visit)); } catch { /* Keep the in-memory copy. */ }
}

export function markCatalogDetail() {
  const visit = storedVisit();
  if (!visit?.awaitingDetail || visit.detailUrl !== window.location.href) return;
  markCurrentEntry(visit.id);
  visit.awaitingDetail = false;
}

export function canReturnToCatalog(returnTo: string) {
  const visit = storedVisit();
  return visit !== undefined && !visit.awaitingDetail &&
    visit.id === window.history.state?.catalogVisitId &&
    visit.detailUrl === window.location.href &&
    visit.catalogUrl === new URL(returnTo, window.location.href).href;
}

export function getCatalogSnapshot() {
  const visit = storedVisit();
  if (visit?.catalogUrl === window.location.href && visit.id === window.history.state?.catalogVisitId) return visit;
  return undefined;
}

export function subscribeToCatalogHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}
