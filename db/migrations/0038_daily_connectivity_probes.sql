ALTER TABLE sites ADD COLUMN health_manual_status TEXT CHECK (health_manual_status IN ('UP', 'DOWN'));
ALTER TABLE sites ADD COLUMN health_manual_at TEXT;
ALTER TABLE sites ADD COLUMN mainland_access_manual INTEGER NOT NULL DEFAULT 0 CHECK (mainland_access_manual IN (0, 1));
ALTER TABLE sites ADD COLUMN mainland_auto_status TEXT CHECK (mainland_auto_status IN ('ACCESSIBLE', 'PARTIAL', 'INACCESSIBLE'));
ALTER TABLE sites ADD COLUMN mainland_auto_checked_at TEXT;
ALTER TABLE sites ADD COLUMN mainland_probe_summary TEXT;
ALTER TABLE sites ADD COLUMN mainland_probe_checked_at TEXT;
ALTER TABLE sites ADD COLUMN mainland_probe_failures INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sites ADD COLUMN mainland_last_auto_round INTEGER NOT NULL DEFAULT 0;

UPDATE sites SET mainland_access_manual = 1 WHERE mainland_access_status <> 'UNTESTED';

-- SQL migrations and catalog imports may insert resources without using the admin API.
CREATE TRIGGER lock_initial_mainland_status AFTER INSERT ON sites
WHEN NEW.mainland_access_manual = 0 AND NEW.mainland_access_status <> 'UNTESTED' AND NEW.mainland_auto_status IS NULL
BEGIN
  UPDATE sites SET mainland_access_manual = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER clear_previous_mainland_probe AFTER UPDATE OF url ON sites
WHEN OLD.url <> NEW.url
BEGIN
  UPDATE sites SET health_last_auto_round = 0, mainland_last_auto_round = 0, mainland_auto_status = NULL, mainland_auto_checked_at = NULL,
    mainland_probe_summary = NULL, mainland_probe_checked_at = NULL, mainland_probe_failures = 0
    WHERE id = NEW.id;
  UPDATE sites SET mainland_access_status = 'UNTESTED', availability_status = 'UNTESTED', availability_checked_at = NULL
    WHERE id = NEW.id AND mainland_access_manual = 0;
END;

CREATE TRIGGER catalog_cache_health_override AFTER UPDATE OF health_manual_status, health_manual_at ON sites
BEGIN
  UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
END;

CREATE TABLE probe_dispatch_slot (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  scheduled_at INTEGER NOT NULL
);
INSERT INTO probe_dispatch_slot (id, scheduled_at) VALUES (1, 0);
