ALTER TABLE sites ADD COLUMN mainland_avg_ms INTEGER CHECK (mainland_avg_ms >= 0);
ALTER TABLE sites ADD COLUMN mainland_http_error INTEGER CHECK (mainland_http_error BETWEEN 400 AND 599);

CREATE TRIGGER clear_mainland_latency AFTER UPDATE OF url ON sites
WHEN NEW.url <> OLD.url
BEGIN
  UPDATE sites SET mainland_avg_ms = NULL, mainland_http_error = NULL WHERE id = NEW.id;
END;
