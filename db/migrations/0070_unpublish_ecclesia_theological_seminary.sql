-- Unpublish Ecclesia Theological Seminary while retaining its catalog record.
UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP WHERE slug = 'ecclesia-theological-seminary' AND published = 1;
