INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 294, 'cbmc-international', 'CBMC 国际', 'CBMC International', 'https://www.cbmcint.com/zh-CN/', 'https://www.cbmcint.com/',
  '面向工商界和专业人士的职场事工，提供每周灵修和门徒训练材料。',
  'CBMC 国际连接各地的基督徒企业家和专业人士。读者可以在《星期一甘露》（Monday Manna）中阅读从圣经角度探讨职场问题的短文，也可以查找门徒训练材料、电子书和各地区的联络方式。',
  '/site-logos/cbmc-international-121306d5eae3.webp', '/site-images/cbmc-international-f2ad7501e09d.webp',
  json_array('/site-images/cbmc-international-f2ad7501e09d.webp'), json_array('/site-images/cbmc-international-en-124f961057f3.webp'),
  3, '2026-12-28 01:54:19', '2026-12-28 01:54:19', COALESCE(MAX(position), -1) + 1
FROM sites WHERE category_id = 3
HAVING EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'cbmc-international' AND t.id IN (1, 3, 11, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('cbmc-international', 'zh-Hant', 'CBMC 國際', '面向工商界和專業人士的職場事工，提供每週靈修和門徒訓練材料。', 'CBMC 國際連繫各地的基督徒企業家和專業人士。讀者可以在《星期一甘露》（Monday Manna）中閱讀從聖經角度探討職場問題的短文，也可以查找門徒訓練材料、電子書和各地區的聯絡方式。'),
  ('cbmc-international', 'en', 'CBMC International', 'Weekly workplace devotionals and discipleship resources for business and professional leaders.', 'CBMC International connects Christian business and professional leaders around the world. Read Monday Manna for biblical reflections on everyday decisions at work, explore discipleship materials and ebooks, or find a regional contact.')
ON CONFLICT (slug, locale) DO NOTHING;
