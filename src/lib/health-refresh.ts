const channelName = "navigation-health";

export function broadcastHealthChange() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(channelName);
  channel.postMessage("updated");
  channel.close();
}

export function subscribeToHealthChanges(refresh: (changed: boolean) => void, intervalMs = 30_000) {
  let lastRefresh = Date.now();
  const run = (changed: boolean) => { lastRefresh = Date.now(); refresh(changed); };
  const whenVisible = () => {
    if (document.visibilityState === "visible" && Date.now() - lastRefresh >= intervalMs) run(false);
  };
  const timer = window.setInterval(whenVisible, intervalMs);
  const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(channelName);
  channel?.addEventListener("message", () => run(true));
  document.addEventListener("visibilitychange", whenVisible);
  return () => {
    window.clearInterval(timer);
    channel?.close();
    document.removeEventListener("visibilitychange", whenVisible);
  };
}
