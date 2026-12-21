export const initialCheckDelayMs = 30_000;
export const checkIntervalMs = 24 * 60 * 60 * 1000;
export const workerDispatchIntervalMs = 5 * 60 * 1000;

export function scheduleChecks(run: () => Promise<void>, onError: (error: unknown) => void) {
  let running = false;
  let interval: ReturnType<typeof setInterval> | undefined;
  const tick = async () => {
    if (running) return;
    running = true;
    try { await run(); }
    catch (error) { onError(error); }
    finally { running = false; }
  };
  const timer = setTimeout(() => {
    interval = setInterval(() => void tick(), checkIntervalMs);
    void tick();
  }, initialCheckDelayMs);
  return () => { clearTimeout(timer); clearInterval(interval); };
}
