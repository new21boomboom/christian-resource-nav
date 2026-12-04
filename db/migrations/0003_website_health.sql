ALTER TABLE sites ADD COLUMN mainland_access_status TEXT NOT NULL DEFAULT 'UNTESTED'
  CHECK (mainland_access_status IN ('ACCESSIBLE', 'INACCESSIBLE', 'UNTESTED'));
UPDATE sites SET mainland_access_status = CASE availability_status
  WHEN 'DIRECT' THEN 'ACCESSIBLE'
  WHEN 'BLOCKED' THEN 'INACCESSIBLE'
  ELSE 'UNTESTED'
END;
-- The original human confirmation date and note remain the mainland metadata.
ALTER TABLE sites ADD COLUMN health_status TEXT NOT NULL DEFAULT 'UNKNOWN'
  CHECK (health_status IN ('UNKNOWN', 'UP', 'DOWN'));
ALTER TABLE sites ADD COLUMN health_checked_at TEXT;
ALTER TABLE sites ADD COLUMN health_last_success_at TEXT;
ALTER TABLE sites ADD COLUMN health_consecutive_failures INTEGER NOT NULL DEFAULT 0
  CHECK (health_consecutive_failures >= 0);
ALTER TABLE availability_checks ADD COLUMN success INTEGER CHECK (success IN (0, 1));
ALTER TABLE availability_checks ADD COLUMN trigger TEXT CHECK (trigger IN ('AUTO', 'MANUAL'));

CREATE TABLE site_check_leases (
  site_id INTEGER PRIMARY KEY REFERENCES sites(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
