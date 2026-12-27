-- Add The Historic Faith's Traditional Chinese and English resources.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 283, 'the-historic-faith', '历史信仰', 'The Historic Faith', 'https://thehistoricfaith.com/zh-hant', 'https://thehistoricfaith.com/', '免费早期教会课程、教父文库、有声圣经与查经工具。', '好牧人协会运营的基督教教育网站，从再洗礼派传统出发，提供[早期教会课程](https://thehistoricfaith.com/zh-hant/course-catalog-v2)、尼西亚前教父著作、有声圣经及原文查经工具。教父文库的现代改写为英文，可与原文对照。详见[事工介绍](https://thehistoricfaith.com/zh-hant/about)。', '/site-logos/the-historic-faith-2a3078619bbd.webp', '/site-images/the-historic-faith-8baf18eef92d.webp', '["/site-images/the-historic-faith-8baf18eef92d.webp"]', '["/site-images/the-historic-faith-en-97a14775b3d4.webp"]', 2, '2026-12-27 08:26:44', '2026-12-27 08:26:44',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'the-historic-faith' AND c.id = 1 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'the-historic-faith' AND t.id IN (1, 3, 8, 12, 13, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('the-historic-faith', 'zh-Hant', '歷史信仰', '免費早期教會課程、教父文庫、有聲聖經與查經工具。', '好牧人協會營運的基督教教育網站，從再洗禮派傳統出發，提供[早期教會課程](https://thehistoricfaith.com/zh-hant/course-catalog-v2)、尼西亞前教父著作、有聲聖經及原文查經工具。教父文庫的現代改寫為英文，可與原文對照。詳見[事工介紹](https://thehistoricfaith.com/zh-hant/about)。'),
  ('the-historic-faith', 'en', 'The Historic Faith', 'Free early church courses, an Ante-Nicene Fathers library, audio Bibles, and Bible study tools.', 'Operated by the Society of the Good Shepherd, this education site approaches early Christianity from an Anabaptist perspective. Browse [courses](https://thehistoricfaith.com/course-catalog-v2), listen to audio Bibles, or read early Christian writings in modern English alongside the source texts.')
ON CONFLICT (slug, locale) DO NOTHING;
