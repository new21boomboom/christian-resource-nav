CREATE TABLE mainland_history (
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  checked_at INTEGER NOT NULL,
  telecom INTEGER NOT NULL, unicom INTEGER NOT NULL, mobile INTEGER NOT NULL,
  telecom_ms INTEGER, unicom_ms INTEGER, mobile_ms INTEGER,
  PRIMARY KEY (site_id, checked_at)
) STRICT, WITHOUT ROWID;
CREATE INDEX mainland_history_time ON mainland_history(checked_at);

CREATE TRIGGER clear_mainland_history AFTER UPDATE OF url ON sites
WHEN NEW.url <> OLD.url
BEGIN
  DELETE FROM mainland_history WHERE site_id = NEW.id;
END;
