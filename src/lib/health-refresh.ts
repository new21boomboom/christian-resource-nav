const channelName = "navigation-health";

export function broadcastHealthChange() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(channelName);
  channel.postMessage("updated");
  channel.close();
}

export function subscribeToHealthChanges(refresh: () => void) {
  const whenVisible = () => { if (document.visibilityState === "visible") refresh(); };
  const timer = window.setInterval(whenVisible, 30_000);
  const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(channelName);
  channel?.addEventListener("message", whenVisible);
  document.addEventListener("visibilitychange", whenVisible);
  return () => {
    window.clearInterval(timer);
    channel?.close();
    document.removeEventListener("visibilitychange", whenVisible);
  };
}
