UPDATE categories
SET name = '在线学习', description = '圣经课程、神学教育、电子书与教会历史资料', updated_at = CURRENT_TIMESTAMP
WHERE name = '在线课程'
  AND NOT EXISTS (SELECT 1 FROM categories WHERE name = '在线学习');

UPDATE categories
SET name = '神学院校', description = '神学院、大学神学系与院校相关资源', updated_at = CURRENT_TIMESTAMP
WHERE name = '院校与图书馆'
  AND NOT EXISTS (SELECT 1 FROM categories WHERE name = '神学院校');

WITH target AS MATERIALIZED (
  SELECT category.id, COALESCE(MAX(site.position), -1) AS last_position
  FROM categories AS category
  LEFT JOIN sites AS site ON site.category_id = category.id
  WHERE category.name = '在线学习'
  GROUP BY category.id
), moves(slug, offset_from_end) AS (
  VALUES ('china-christianity-database', 1), ('wedevote-bookstore', 2),
         ('biographical-dictionary-chinese-christianity', 3), ('beth-hamidrash', 4)
)
UPDATE sites
SET category_id = target.id, position = target.last_position + moves.offset_from_end,
    updated_at = CURRENT_TIMESTAMP
FROM target CROSS JOIN moves
WHERE sites.slug = moves.slug
  AND sites.category_id = (SELECT id FROM categories WHERE name = '神学院校');

DELETE FROM site_extra_categories
WHERE EXISTS (
  SELECT 1 FROM sites JOIN categories ON categories.id = sites.category_id
  WHERE sites.id = site_extra_categories.site_id
    AND sites.category_id = site_extra_categories.category_id
    AND categories.name = '在线学习'
    AND sites.slug IN ('china-christianity-database', 'wedevote-bookstore',
                       'biographical-dictionary-chinese-christianity', 'beth-hamidrash')
);
