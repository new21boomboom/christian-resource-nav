-- Unpublish Wang Yi Library from the public resource directory while retaining its record.
UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP WHERE slug = 'wang-yi-library';
