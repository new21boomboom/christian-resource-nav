CREATE TABLE cloudflare_probe_rounds (
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  round INTEGER NOT NULL,
  PRIMARY KEY (site_id, round)
);
CREATE INDEX idx_cloudflare_probe_rounds_round ON cloudflare_probe_rounds(round);
