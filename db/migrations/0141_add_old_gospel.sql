-- Add Old Gospel.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 277, 'old-gospel', '古旧福音', 'Old Gospel', 'https://old-gospel.net/', NULL, '收录清教徒著作、改革宗神学文章、讲道和圣经注释译文。', '简体中文阅读网站，按主题整理清教徒与改革宗著作、司布真讲道和马太亨利圣经注释。可在线阅读，也可在资源下载栏目查找站方提供的资料。', '/site-logos/old-gospel-41fed9cbb7bb.webp', '/site-images/old-gospel-8bb48bb08599.webp', '["/site-images/old-gospel-8bb48bb08599.webp"]', '[]', 2, '2026-12-23 15:38:08', '2026-12-23 15:38:08',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'old-gospel' AND t.id IN (1, 12, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('old-gospel', 'zh-Hant', '古舊福音', '收錄清教徒著作、改革宗神學文章、講道和聖經註釋譯文。', '簡體中文閱讀網站，按主題整理清教徒與改革宗著作、司布真講道和馬太亨利聖經註釋。可線上閱讀，也可在資源下載欄目查找站方提供的資料。'),
  ('old-gospel', 'en', 'Old Gospel', 'A Chinese library of Puritan writings, Reformed theology, sermons, and Bible commentaries.', 'Browse Simplified Chinese translations of Puritan and Reformed works, sermons by Charles Spurgeon, and Matthew Henry’s Bible commentary. The site also has a section for downloadable resources.')
ON CONFLICT (slug, locale) DO NOTHING;
