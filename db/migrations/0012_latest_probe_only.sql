-- Retain one deduplication marker alongside the latest status for each site.
ALTER TABLE sites ADD COLUMN health_last_auto_round INTEGER NOT NULL DEFAULT 0;
UPDATE sites SET health_last_auto_round = COALESCE((
  SELECT MAX(round) FROM cloudflare_probe_rounds WHERE site_id = sites.id
), 0) WHERE id IN (SELECT site_id FROM cloudflare_probe_rounds);
DELETE FROM cloudflare_probe_rounds;
