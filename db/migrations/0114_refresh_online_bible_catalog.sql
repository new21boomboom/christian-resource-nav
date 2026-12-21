UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP WHERE slug = 'godsj-online-bible' AND published = 1;

INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 255, 'god66-bible', '基督教圣经（god66.cn）', NULL, 'http://www.god66.cn/', '在线阅读和搜索多种圣经译本。', '按书卷和章节阅读圣经，网站列有简繁体和合本、吕振中译本、新译本，以及 KJV、NIV 等英文译本，并提供经文、人名和地名搜索。', '/site-logos/god66-bible-05a052d3f761.webp', '/site-images/god66-bible-632379d002af.webp', 1, 23, '2026-12-19 12:23:53', '2026-12-19 12:23:53'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 5, 12, 13) WHERE sites.slug='god66-bible';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('god66-bible', 'zh-Hant', '基督教聖經（god66.cn）', '線上閱讀和搜尋多種聖經譯本。', '按書卷和章節閱讀聖經。網站列有繁簡體和合本、呂振中譯本、新譯本，以及 KJV、NIV 等英文譯本，並提供經文、人名和地名搜尋。'),
  ('god66-bible', 'en', 'Christian Bible (god66.cn)', 'Read and search multiple Bible translations online.', 'Browse Bible books and chapters in Chinese and English translations, including the Chinese Union Version, KJV and NIV. The site includes searches for verses, people and places.') ON CONFLICT(slug,locale) DO NOTHING;

INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 256, 'hangzhou-church-online-bible', '杭州教会 · 在线圣经', NULL, 'https://hzjh.hangzhouchurch.com/bible/index.html', '按旧约和新约书卷阅读中文圣经。', '杭州教会网站的中文圣经阅读入口。可在旧约和新约目录中选择书卷，再进入对应章节。', NULL, '/site-images/hangzhou-church-online-bible-9a71db6688ca.webp', 1, 24, '2026-12-19 12:23:53', '2026-12-19 12:23:53'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16) WHERE sites.slug='hangzhou-church-online-bible';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('hangzhou-church-online-bible', 'zh-Hant', '杭州教會 · 線上聖經', '按舊約和新約書卷閱讀中文聖經。', '杭州教會網站的中文聖經閱讀入口。可在舊約和新約目錄中選擇書卷，再進入相應章節。'),
  ('hangzhou-church-online-bible', 'en', 'Hangzhou Church Online Bible', 'Browse the Old and New Testaments in Chinese.', 'Hangzhou Church’s Chinese Bible reading page organizes the Old and New Testaments by book and chapter.') ON CONFLICT(slug,locale) DO NOTHING;

INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 257, 'biblenow', 'BibleNow 中文圣经', 'BibleNow', 'https://biblenow.net/zh', '免费在线读经，支持经文搜索和切换译本。', '无需登录即可免费在线读经。中文版提供《圣经当代译本修订版》（CCB），可按新旧约书卷浏览，也可搜索经文、查看每日经文和切换译本。', NULL, '/site-images/biblenow-117fdbb42870.webp', 1, 25, '2026-12-19 12:23:53', '2026-12-19 12:23:53'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 12) WHERE sites.slug='biblenow';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('biblenow', 'zh-Hant', 'BibleNow 中文聖經', '免費線上讀經，支援經文搜尋和切換譯本。', '無需登入即可免費線上讀經。中文版提供《聖經當代譯本修訂版》（CCB），可按新舊約書卷瀏覽，也可搜尋經文、查看每日經文和切換譯本。'),
  ('biblenow', 'en', 'BibleNow', 'Read and search the Bible online for free.', 'Read the Bible online for free, with no sign-in required. The Chinese page offers the Chinese Contemporary Bible (CCB), Old and New Testament book lists, Bible search, a daily verse, and a translation selector.') ON CONFLICT(slug,locale) DO NOTHING;
