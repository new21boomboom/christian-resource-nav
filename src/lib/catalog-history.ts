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
let sameDocumentVisit = false;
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
  sameDocumentVisit = true;
  markCurrentEntry(visit.id);
  try { window.sessionStorage.setItem(catalogStorageKey, JSON.stringify(visit)); } catch { /* Keep the in-memory copy. */ }
}

// A copied detail URL must not inherit a prior visit's filters in the same tab.
export function detailCatalogPath() {
  const visit = storedVisit();
  if (!visit || visit.detailUrl !== window.location.href) return null;
  const catalog = new URL(visit.catalogUrl);
  catalog.hash = "";
  const fromList = visit.awaitingDetail && (sameDocumentVisit || document.referrer === catalog.href);
  if (!fromList && visit.id !== window.history.state?.catalogVisitId) return null;
  return catalog.pathname + catalog.search;
}

export function markCatalogDetail() {
  const visit = storedVisit();
  if (!visit?.awaitingDetail || !detailCatalogPath()) return;
  markCurrentEntry(visit.id);
  visit.awaitingDetail = false;
  try { window.sessionStorage.setItem(catalogStorageKey, JSON.stringify(visit)); } catch { /* In-memory only. */ }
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
