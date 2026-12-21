DELETE FROM site_tags
WHERE tag_id = 23 AND site_id IN (
  SELECT id FROM sites WHERE slug IN ('heavenly-melody', 'aizanmei', 'praise-as-one', 'h-music')
);

UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
