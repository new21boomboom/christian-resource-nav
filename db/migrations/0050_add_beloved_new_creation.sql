INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 147) THEN NULL ELSE 147 END,
  'beloved-new-creation', '新造的宝贝', 'Beloved New Creation', 'https://www.belovednewcreation.com/', '繁体中文圣经学习网站，提供图解圣经、圣经地图、历史背景和灵修材料。', '新造的宝贝（Beloved New Creation）是一个繁体中文的圣经学习网站。可从图解圣经入手，结合经文、地图与历史背景阅读，也可浏览灵修、祷告和圣经英语学习材料。网站自述由英国团队创建，公开介绍未列出所属教会或完整信仰声明。', '/api/uploads/beloved-new-creation-logo.png', '/api/uploads/beloved-new-creation-cover.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-08 14:16:55', '2026-12-08 14:16:55'
FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'beloved-new-creation' AND tags.id IN (1, 9, 12);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '新造的寶貝', '繁體中文聖經學習網站，提供圖解聖經、聖經地圖、歷史背景和靈修材料。', '新造的寶貝（Beloved New Creation）是一個繁體中文的聖經學習網站。可從圖解聖經入手，結合經文、地圖與歷史背景閱讀，也可瀏覽靈修、禱告和聖經英語學習材料。網站自述由英國團隊創建，公開介紹未列出所屬教會或完整信仰聲明。'),
  ('en', 'Beloved New Creation', 'A Traditional Chinese Bible learning site with illustrated overviews, maps, historical context, and devotionals.', 'Beloved New Creation offers illustrated Bible overviews alongside Scripture, maps, and historical context. It also offers devotionals, prayer resources, and Bible-based English learning materials. The site describes its founders as a UK-based team. Its public introduction does not list a church affiliation or a full statement of faith.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'beloved-new-creation', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'beloved-new-creation')
ON CONFLICT (slug, locale) DO NOTHING;
