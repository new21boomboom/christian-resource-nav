INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, position)
SELECT 'houston-chinese-church', '晓士顿中国教会', 'Houston Chinese Church', 'https://ch.hcchome.org/', 'https://en.hcchome.org/',
  '按圣经书卷、专题或讲员查找华语和粤语主日讲道。', '晓士顿中国教会位于美国得克萨斯州休斯敦。读经时想听一段经文的讲解，可以打开[华语讲道库](https://ch.hcchome.org/mandarin/sermon/allsermons)或[粤语讲道库](https://ch.hcchome.org/cantonese/sermon/allsermons)，在「圣经书卷」中选一卷书，再按题目找讲道。收听录音或观看视频无需注册。',
  '/site-logos/houston-chinese-church-5351455a0c3d.webp', '/site-images/houston-chinese-church-4d4fbf465225.webp', '["/site-images/houston-chinese-church-4d4fbf465225.webp"]', '["/site-images/houston-chinese-church-en-49bfd7175813.webp"]',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
  AND EXISTS (SELECT 1 FROM categories WHERE name = '在线学习' AND enabled = 1)
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 8, 12, 16, 20)
WHERE s.slug = 'houston-chinese-church' AND s.url = 'https://ch.hcchome.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '在线学习'
WHERE s.slug = 'houston-chinese-church' AND s.url = 'https://ch.hcchome.org/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Houston Chinese Church', 'Explore English sermon series and browse Mandarin and Cantonese messages by book of the Bible.', 'Houston Chinese Church in Houston, Texas, offers sermons in three languages. Browse [English sermon series](https://en.hcchome.org/sermon-series) on Mark, the Psalms and the life of Joseph. The [Mandarin](https://ch.hcchome.org/mandarin/sermon/allsermons) and [Cantonese](https://ch.hcchome.org/cantonese/sermon/allsermons) archives let you filter by book of the Bible, topic or speaker.'
FROM sites WHERE slug = 'houston-chinese-church' AND url = 'https://ch.hcchome.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '曉士頓中國教會', '按聖經書卷、專題或講員查找華語和粵語主日講道。', '曉士頓中國教會位於美國德克薩斯州休士頓。讀經時想聽一段經文的講解，可以打開[華語講道庫](https://ch.hcchome.org/mandarin/sermon/allsermons)或[粵語講道庫](https://ch.hcchome.org/cantonese/sermon/allsermons)，在「聖經書卷」中選一卷書，再按題目找講道。收聽錄音或觀看影片無需註冊。'
FROM sites WHERE slug = 'houston-chinese-church' AND url = 'https://ch.hcchome.org/';
