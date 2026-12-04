import { useMemo, useSyncExternalStore } from "react";

const navigationChanged = "aifamily:navigation";
const browserLocation = () => window.location.pathname + window.location.search;
const serverLocation = () => "/";

function subscribe(listener: () => void) {
  window.addEventListener(navigationChanged, listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener(navigationChanged, listener);
    window.removeEventListener("popstate", listener);
  };
}

export function observeFilterHistory() {
  const replace = window.history.replaceState.bind(window.history);
  window.history.replaceState = (...args) => {
    replace(...args);
    window.dispatchEvent(new Event(navigationChanged));
  };
}

function useLocation() {
  return useSyncExternalStore(subscribe, browserLocation, serverLocation);
}

export function usePathname() {
  return useLocation().split("?")[0];
}

export function useSearchParams() {
  const location = useLocation();
  return useMemo(() => new URLSearchParams(location.split("?")[1]), [location]);
}

const router = {
  push: (url: string) => window.location.assign(url),
  replace: (url: string) => window.location.replace(url),
  back: () => window.history.back(),
  refresh: () => {},
};

export const useRouter = () => router;
