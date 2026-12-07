-- Move PerfectCast to the end of the Apps & Software editorial order.
UPDATE sites
SET position = (
  SELECT COALESCE(MAX(other.position) + 1, 0)
  FROM sites other
  WHERE other.category_id = 5 AND other.slug <> 'perfectcast-projection' AND other.deleted_at IS NULL
)
WHERE slug = 'perfectcast-projection' AND category_id = 5 AND deleted_at IS NULL;
