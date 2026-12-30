INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 330, 'traveller-of-faith', '信心旅人', 'Traveller of Faith', 'https://we-tof.org/',
  '收听华语讲道，阅读信仰问答、生活札记和祷告文。',
  '信心旅人由马来西亚基督教卫理公会砂拉越华人年议会资讯传播部于 2022 年创办。想听讲道，可以从[圣经徒步游](https://we-tof.org/category/path-of-sound/bible-walking-tour/)里的《空中讲坛》和《宋尚节讲道集》开始。[信仰小学堂](https://we-tof.org/category/forest-of-word/school-of-faith/)用短文回应生活中的疑问，例如「祷告，真的能改变结果吗？」',
  '/site-logos/traveller-of-faith-548f9c83aa8b.webp', '/site-images/traveller-of-faith-80a179cd2244.webp',
  '["/site-images/traveller-of-faith-80a179cd2244.webp"]', '["/site-images/traveller-of-faith-80a179cd2244.webp"]',
  6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'traveller-of-faith' AND t.id IN (1, 10, 12, 17, 20);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('traveller-of-faith', 'zh-Hant', '信心旅人', '收聽華語講道，閱讀信仰問答、生活札記和禱告文。',
   '信心旅人由馬來西亞基督教衛理公會砂拉越華人年議會資訊傳播部於 2022 年創辦。想聽講道，可以從[聖經徒步遊](https://we-tof.org/category/path-of-sound/bible-walking-tour/)裡的《空中講壇》和《宋尚節講道集》開始。[信仰小學堂](https://we-tof.org/category/forest-of-word/school-of-faith/)用短文回應生活中的疑問，例如「禱告，真的能改變結果嗎？」'),
  ('traveller-of-faith', 'en', 'Traveller of Faith', 'Chinese-language sermons, short reflections on faith and everyday life, and prayers.',
   'The Sarawak Chinese Annual Conference of the Methodist Church in Malaysia launched Traveller of Faith in 2022. Browse [Bible Walking Tour](https://we-tof.org/category/path-of-sound/bible-walking-tour/) for sermons, including a collection by John Sung. [School of Faith](https://we-tof.org/category/forest-of-word/school-of-faith/) explores everyday questions such as whether prayer can change an outcome. Both sections are in Chinese.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
