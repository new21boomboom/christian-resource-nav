-- Replay only the latest qualified failure recorded by the old two-round rule.
UPDATE sites SET
    mainland_auto_status = 'INACCESSIBLE',
    mainland_auto_checked_at = mainland_probe_checked_at,
    mainland_access_status = CASE WHEN mainland_access_manual = 0 THEN 'INACCESSIBLE' ELSE mainland_access_status END,
    availability_status = CASE WHEN mainland_access_manual = 0 THEN 'BLOCKED' ELSE availability_status END,
    availability_checked_at = CASE WHEN mainland_access_manual = 0 THEN mainland_probe_checked_at ELSE availability_checked_at END
WHERE deleted_at IS NULL AND mainland_probe_failures > 0 AND mainland_probe_checked_at IS NOT NULL
  AND (mainland_auto_checked_at IS NULL OR mainland_auto_checked_at < mainland_probe_checked_at);
