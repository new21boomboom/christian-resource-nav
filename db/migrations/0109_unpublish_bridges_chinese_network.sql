UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'bridges-chinese-network' AND published = 1;
