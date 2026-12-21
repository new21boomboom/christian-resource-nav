WITH destination AS MATERIALIZED (
  SELECT c.id, COALESCE(MAX(s.position), -1) AS last_position
  FROM categories c LEFT JOIN sites s ON s.category_id = c.id
  WHERE c.name = '神学院校'
  GROUP BY c.id
), moves(slug, offset_from_end) AS (
  VALUES ('timothy-training-international', 1), ('ciu-chinese-online', 2),
         ('covenant-evangelical-theological-seminary', 3), ('gordon-conwell-chinese-semlink', 4)
)
UPDATE sites
SET category_id = destination.id, position = destination.last_position + moves.offset_from_end,
    updated_at = CURRENT_TIMESTAMP
FROM destination CROSS JOIN moves
WHERE sites.slug = moves.slug AND sites.deleted_at IS NULL
  AND sites.category_id = (SELECT id FROM categories WHERE name = '在线学习');

-- Remove the old membership and any redundant cross-listing of the new primary category.
DELETE FROM site_extra_categories
WHERE category_id IN (SELECT id FROM categories WHERE name IN ('在线学习', '神学院校'))
  AND site_id IN (
    SELECT s.id FROM sites s JOIN categories c ON c.id = s.category_id
    WHERE c.name = '神学院校' AND s.deleted_at IS NULL
      AND s.slug IN ('timothy-training-international', 'ciu-chinese-online',
                     'covenant-evangelical-theological-seminary', 'gordon-conwell-chinese-semlink')
  );
