INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'antioch-missions', '安提阿事奉团', 'Antioch Missions', 'https://antioch-missions.org/zh/', 'https://antioch-missions.org/en/home',
  '阅读每月中国代祷事项，了解短宣、关怀和圣经教材事工。', '安提阿事奉团于 1986 年成立，主要服事中国教会和信徒。个人或小组可从首页阅读每月代祷信，按主题了解教会和社区的需要。「服事」栏目介绍短期团队、困难家庭关怀，以及为教会提供圣经和主日学教材的工作。',
  '/site-logos/antioch-missions-f0bf72218650.webp', '/site-images/antioch-missions-17b2459963b3.webp', '["/site-images/antioch-missions-17b2459963b3.webp"]', '["/site-images/antioch-missions-en-c7e9fd0ae903.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 11, 12, 17, 24)
WHERE s.slug = 'antioch-missions' AND s.url = 'https://antioch-missions.org/zh/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '安提阿事奉團', '閱讀每月中國代禱事項，了解短宣、關懷和聖經教材事工。', '安提阿事奉團於 1986 年成立，主要服事中國教會和信徒。個人或小組可從首頁閱讀每月代禱信，按主題了解教會和社區的需要。「服事」欄目介紹短期團隊、困難家庭關懷，以及為教會提供聖經和主日學教材的工作。' FROM sites WHERE slug = 'antioch-missions' AND url = 'https://antioch-missions.org/zh/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Antioch Missions', 'Monthly prayer guides for China, short-term teams and practical support for churches.', 'Founded in 1986, Antioch Missions serves churches and communities in China. Individuals and groups can use the monthly prayer guides to explore local needs. The Serve section introduces short-term teams, care for families in need and the distribution of Bibles and Sunday school materials.' FROM sites WHERE slug = 'antioch-missions' AND url = 'https://antioch-missions.org/zh/';
