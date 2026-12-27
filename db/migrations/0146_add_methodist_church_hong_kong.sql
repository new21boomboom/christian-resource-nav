-- Add the official website of The Methodist Church, Hong Kong.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 282, 'methodist-church-hong-kong', '香港基督教循道卫理联合教会', 'The Methodist Church, Hong Kong', 'https://www.methodist.org.hk/', '香港循道卫理宗教会官网，提供堂会资料、崇拜资讯和教会出版物。', '官网可查阅堂会资料、崇拜与活动资讯，以及教会刊物、牧养和社会服务事工。也可查阅[本会信仰立场](https://www.methodist.org.hk/about/faith/)。', '/site-logos/methodist-church-hong-kong-ed77bfaef8f3.webp', '/site-images/methodist-church-hong-kong-8c16d2110064.webp', '["/site-images/methodist-church-hong-kong-8c16d2110064.webp"]', '["/site-images/methodist-church-hong-kong-8c16d2110064.webp"]', 3, '2026-12-27 08:12:35', '2026-12-27 08:12:35',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'methodist-church-hong-kong' AND t.id IN (1, 7, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('methodist-church-hong-kong', 'zh-Hant', '香港基督教循道衞理聯合教會', '香港循道衞理宗教會官網，提供堂會資料、崇拜資訊和教會出版物。', '官網可查閱堂會資料、崇拜與活動資訊，以及教會刊物、牧養和社會服務事工。也可查閱[本會信仰立場](https://www.methodist.org.hk/about/faith/)。'),
  ('methodist-church-hong-kong', 'en', 'The Methodist Church, Hong Kong', 'Official website of the Methodist Church in Hong Kong, with congregation information, worship updates, and publications.', 'The website lists congregations and provides worship information, events, publications, and information about pastoral and social service ministries. The main site and its [statement of faith](https://www.methodist.org.hk/about/faith/) are in Traditional Chinese.')
ON CONFLICT (slug, locale) DO NOTHING;
