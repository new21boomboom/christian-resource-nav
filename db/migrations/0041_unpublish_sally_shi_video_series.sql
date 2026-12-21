UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'sally-shi-video-series' AND published = 1;
