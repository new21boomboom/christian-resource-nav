UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'journal-research-christianity-china' AND published = 1;
