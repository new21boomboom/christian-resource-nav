INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 140) THEN NULL ELSE 140 END,
  'grace-and-light-finland', '古道恩光｜芬兰福音归正华人教会', 'Grace and Light: Evangelical Reformed Chinese Community', 'https://thewaythelight.wordpress.com/', '芬兰埃斯波的华人改革宗教会，官网提供中文聚会资讯、查经和信仰文章。', '古道恩光是芬兰福音归正华人教会（团契）的网站。教会在埃斯波聚会，按长老会传统开展事工。首页可查阅教会的信仰告白、主日聚会地点、查经与课程安排。[天路思与言](https://thewaythelight.wordpress.com/articles/)收录读经、灵修和信仰文章。参加聚会前可通过官网确认时间。', '/site-logos/grace-and-light-finland.png', '/site-images/grace-and-light-finland.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-07 08:02:21', '2026-12-07 08:02:21'
FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'grace-and-light-finland' AND tags.id IN (1, 9, 12, 17);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '古道恩光｜芬蘭福音歸正華人教會', '芬蘭埃斯波的華人改革宗教會，官網提供中文聚會資訊、查經和信仰文章。', '古道恩光是芬蘭福音歸正華人教會（團契）的網站。教會在埃斯波聚會，按長老會傳統開展事工。首頁可查閱教會的信仰告白、主日聚會地點、查經與課程安排。[天路思與言](https://thewaythelight.wordpress.com/articles/)收錄讀經、靈修和信仰文章。參加聚會前可透過官網確認時間。'),
  ('en', 'Grace and Light | Evangelical Reformed Chinese Community', 'A Chinese Reformed church in Espoo, Finland, with Chinese-language service information, Bible studies, and articles.', 'Grace and Light is the website of the Evangelical Reformed Chinese Community. The church meets in Espoo and follows the Presbyterian tradition. Its homepage lists its statement of faith, Sunday meeting location, Bible studies, and courses. The [articles section](https://thewaythelight.wordpress.com/articles/) covers Scripture, devotional practice, and Christian faith. Check the website before attending for current meeting times.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'grace-and-light-finland', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'grace-and-light-finland')
ON CONFLICT (slug, locale) DO NOTHING;
