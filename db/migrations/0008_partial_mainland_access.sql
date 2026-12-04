ALTER TABLE sites RENAME COLUMN mainland_access_status TO previous_mainland_access_status;

ALTER TABLE sites ADD COLUMN mainland_access_status TEXT NOT NULL DEFAULT 'UNTESTED'
  CHECK (mainland_access_status IN ('ACCESSIBLE', 'PARTIAL', 'INACCESSIBLE', 'UNTESTED'));

-- Restore partial access recorded before the mainland status column existed.
UPDATE sites SET mainland_access_status = CASE
  WHEN previous_mainland_access_status = 'UNTESTED' AND availability_status = 'PARTIAL' THEN 'PARTIAL'
  ELSE previous_mainland_access_status
END;

ALTER TABLE sites DROP COLUMN previous_mainland_access_status;
