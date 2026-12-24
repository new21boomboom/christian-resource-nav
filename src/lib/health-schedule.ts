export const initialCheckDelayMs = 30_000;
export const checkIntervalMs = 24 * 60 * 60 * 1000;
export const workerDispatchIntervalMs = 5 * 60 * 1000;

// Dispatch and lease acquisition must agree on the same round.
export const onlineDueAt = `health_last_auto_round + CASE
  WHEN health_status = 'UNKNOWN' AND health_last_success_at IS NULL THEN
    CASE health_consecutive_failures WHEN 1 THEN ${15 * 60_000} WHEN 2 THEN ${60 * 60_000} ELSE ${checkIntervalMs} END
  ELSE ${checkIntervalMs} END`;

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
