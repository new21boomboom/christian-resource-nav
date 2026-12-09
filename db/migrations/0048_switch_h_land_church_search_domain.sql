UPDATE sites
SET url = 'https://h-land.live/church/search',
    health_status = 'UNKNOWN',
    health_checked_at = NULL,
    health_last_success_at = NULL,
    health_consecutive_failures = 0,
    health_auto_http_status = NULL,
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'h-land-church-search' AND url = 'https://h.land/church/search' AND deleted_at IS NULL;
