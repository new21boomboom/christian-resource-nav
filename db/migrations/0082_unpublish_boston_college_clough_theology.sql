UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'boston-college-clough-theology' AND published = 1;
