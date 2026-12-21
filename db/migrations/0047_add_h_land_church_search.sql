INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 145) THEN NULL ELSE 145 END,
  'h-land-church-search', 'H.Land 教会与机构查询', 'H.Land 黃頁', 'https://h.land/church/search', '可按关键词查询教会和基督教机构，并在「教会」和「组织」之间筛选。', 'H.Land 的黄页提供教会与机构查询。你可以输入名称或地区关键词，再按「教会」或「组织」缩小范围。本站收录此查询工具。到访前请向堂会确认信仰告白、聚会时间及地点。', '/site-logos/h-land-church-search.png', '/site-images/h-land-church-search.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-08 04:05:20', '2026-12-08 04:05:20'
FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'h-land-church-search' AND tags.id IN (1, 12, 13);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', 'H.Land 教會與機構查詢', '可按關鍵字查詢教會和基督教機構，並在「教會」和「組織」之間篩選。', 'H.Land 的黃頁提供教會與機構查詢。你可以輸入名稱或地區關鍵字，再按「教會」或「組織」縮小範圍。本站收錄此查詢工具。到訪前請向堂會確認信仰告白、聚會時間及地點。'),
  ('en', 'H.Land Church and Organization Directory', 'Search for churches and Christian organizations by keyword or listing type.', 'Use H.Land’s directory to search by name or location and filter by church or organization. Before visiting, confirm the church’s statement of faith, service times, and location with the congregation.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'h-land-church-search', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'h-land-church-search')
ON CONFLICT (slug, locale) DO NOTHING;
