UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'notre-dame-theology' AND published = 1;
