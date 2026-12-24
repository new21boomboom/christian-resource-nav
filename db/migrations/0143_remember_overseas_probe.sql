ALTER TABLE sites ADD COLUMN health_overseas_fallback INTEGER NOT NULL DEFAULT 0
  CHECK (health_overseas_fallback IN (0, 1));

CREATE TRIGGER clear_overseas_fallback AFTER UPDATE OF url ON sites
WHEN OLD.url <> NEW.url AND NEW.health_overseas_fallback = 1
BEGIN
  UPDATE sites SET health_overseas_fallback = 0 WHERE id = NEW.id;
END;
