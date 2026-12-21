import { expect, it, vi } from "vitest";
import redirect from "../edge/legacy-domain-redirect";

it("upgrades HTTP and preserves paths, filters and the legacy robots policy", async () => {
  const path = "/zh-hant/sites/demo?from=%2F%3Fcategory%3D4";
  const response = redirect.fetch(new Request(`http://gracemap.link${path}`));
  expect(response.status).toBe(301);
  expect(response.headers.get("location")).toBe(`https://gracemap.link${path}`);
  expect(redirect.fetch(new Request("http://gracemap.link/robots.txt")).status).toBe(301);
  expect(redirect.fetch(new Request("https://aifamily.sbs/robots.txt")).status).toBe(200);
});

it("restores a filtered catalog from a clean detail URL only in its history entry", async () => {
  const storage = new Map<string, string>();
  const catalog = "https://gracemap.link/?category=4&tags=3";
  const history = { state: null, replaceState(state: null) { this.state = state; } };
  const location = { href: catalog };
  vi.stubGlobal("window", { history, location, scrollY: 630, sessionStorage: {
    getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value),
  } });
  vi.stubGlobal("document", { referrer: catalog });
  try {
    const home = await import("@/lib/catalog-history");
    home.rememberCatalog("/sites/demo", { requestKey: "category=4", sites: [], total: 0, page: 1, error: "" });
    const previous = history.state;
    history.state = null;
    location.href = "https://gracemap.link/sites/demo";
    vi.resetModules();
    const detail = await import("@/lib/catalog-history");
    detail.markCatalogDetail();
    expect(detail.detailCatalogPath()).toBe("/?category=4&tags=3");
    expect(detail.canReturnToCatalog("/?category=4&tags=3")).toBe(true);
    vi.resetModules();
    const refreshed = await import("@/lib/catalog-history");
    expect(refreshed.canReturnToCatalog("/?category=4&tags=3")).toBe(true);
    history.state = null;
    expect(refreshed.detailCatalogPath()).toBeNull();
    history.state = previous;
    location.href = catalog;
    expect(refreshed.getCatalogSnapshot()?.scrollY).toBe(630);
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
