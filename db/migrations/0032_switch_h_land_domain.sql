-- Switch both H.Land resources to the mainland-accessible domain.
DELETE FROM site_check_leases
WHERE site_id IN (
  SELECT id FROM sites WHERE slug IN ('h-land', 'h-land-app') AND url LIKE 'https://h.land/%'
);

UPDATE sites
SET url = replace(url, 'https://h.land/', 'https://h-land.live/'),
    description = replace(description, 'https://h.land/', 'https://h-land.live/'),
    mainland_access_status = 'ACCESSIBLE',
    availability_status = 'DIRECT',
    availability_checked_at = '2026-12-06T08:01:18.455Z',
    health_status = 'UNKNOWN',
    health_checked_at = NULL,
    health_last_success_at = NULL,
    health_consecutive_failures = 0,
    updated_at = '2026-12-06 08:01:18'
WHERE slug IN ('h-land', 'h-land-app') AND url LIKE 'https://h.land/%';

UPDATE site_translations
SET description = replace(description, 'https://h.land/', 'https://h-land.live/')
WHERE slug IN ('h-land', 'h-land-app') AND instr(description, 'https://h.land/') > 0;
