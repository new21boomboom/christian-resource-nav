INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 296, 'tmai', 'The Master’s Academy International (TMAI)', 'The Master’s Academy International (TMAI)', 'https://www.tmai.org/', NULL,
  '通过各地的培训中心，为教会领袖提供圣经教导和牧养训练。',
  'The Master’s Academy International (TMAI)与各地教会合作，培训当地牧者和教师。英文官网的 Schools 栏目介绍各地的培训中心，读者也可以了解神学教育项目，阅读各地牧者和学员的故事。',
  '/site-logos/tmai-a87c59c0ec2f.webp', '/site-images/tmai-acad672365f4.webp',
  json_array('/site-images/tmai-acad672365f4.webp'), json_array('/site-images/tmai-acad672365f4.webp'),
  3, '2026-12-28 02:34:12', '2026-12-28 02:34:12', COALESCE(MAX(position), -1) + 1
FROM sites WHERE category_id = 3
HAVING EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'tmai' AND t.id IN (3, 11, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('tmai', 'zh-Hant', 'The Master’s Academy International (TMAI)', '透過各地的培訓中心，為教會領袖提供聖經教導和牧養訓練。', 'The Master’s Academy International (TMAI)與各地教會合作，培訓當地牧者和教師。英文官網的 Schools 欄目介紹各地的培訓中心，讀者也可以了解神學教育計畫，閱讀各地牧者和學員的故事。'),
  ('tmai', 'en', 'The Master’s Academy International (TMAI)', 'A global network of training centers that equip local church leaders to teach the Bible and shepherd their congregations.', 'The Master’s Academy International (TMAI) works with churches to train local pastors and teachers. Browse the Schools section to find training centers, explore theological education initiatives and read stories from pastors and students.')
ON CONFLICT (slug, locale) DO NOTHING;
