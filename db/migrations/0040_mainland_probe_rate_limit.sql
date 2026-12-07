ALTER TABLE probe_dispatch_slot ADD COLUMN mainland_retry_at INTEGER NOT NULL DEFAULT 0;

-- Retry tasks affected by the previous handling of HTTP 429.
UPDATE sites SET mainland_last_auto_round = 0
WHERE deleted_at IS NULL AND mainland_probe_summary = 'Globalping 额度暂满';
