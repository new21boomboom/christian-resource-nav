INSERT INTO sites (slug, name_zh, url, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, position)
SELECT 'jianzhengjc', '直到地极', 'https://jianzhengjc.com/', '听主日讲道，读信仰见证，跟着「早安神学」学习祷告和教会生活。', '「直到地极」由来自不同教会的基督徒共同维护。想按主题听道，可以从[主日信息](https://jianzhengjc.com/zhuri.html)里找《箴言》系列，听听圣经怎样谈家庭关系。想了解基督徒如何面对生活中的难处，可以读[信仰见证](https://jianzhengjc.com/jianzheng1.html)。网站也收录灵修文章和信仰问答。',
  '/site-logos/jianzhengjc-8b5ad6083a45.webp', '/site-images/jianzhengjc-1cd1f0ff4c4b.webp', '["/site-images/jianzhengjc-1cd1f0ff4c4b.webp"]', '["/site-images/jianzhengjc-1cd1f0ff4c4b.webp"]',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '媒体与社区' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12)
WHERE s.slug = 'jianzhengjc' AND s.url = 'https://jianzhengjc.com/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '直到地極', '聽主日講道，讀信仰見證，跟著「早安神學」學習禱告和教會生活。', '「直到地極」由來自不同教會的基督徒共同維護。想按主題聽道，可以從[主日信息](https://jianzhengjc.com/zhuri.html)裡找《箴言》系列，聽聽聖經怎樣談家庭關係。想了解基督徒如何面對生活中的難處，可以讀[信仰見證](https://jianzhengjc.com/jianzheng1.html)。網站也收錄靈修文章和信仰問答。'
FROM sites WHERE slug = 'jianzhengjc' AND url = 'https://jianzhengjc.com/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'To the Ends of the Earth (直到地极)', 'Chinese sermons, personal testimonies, daily readings and short lessons on prayer and church life.', 'Christians from several churches curate this Chinese-language site. Browse [Sunday sermons](https://jianzhengjc.com/zhuri.html) for a series on family relationships in Proverbs, or read [personal testimonies](https://jianzhengjc.com/jianzheng1.html) about facing hardship as a Christian. The site also offers devotional readings and answers to questions about faith.'
FROM sites WHERE slug = 'jianzhengjc' AND url = 'https://jianzhengjc.com/';
