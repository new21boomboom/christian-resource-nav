UPDATE sites SET published = 0, updated_at = CURRENT_TIMESTAMP WHERE slug = 'fychurch-online-bible' AND published = 1;

INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 253, 'godsj-online-bible', '在线圣经网', NULL, 'https://godsj.cn/', '在线阅读和合本、新译本、吕振中译本等中文圣经。', '按书卷和章节阅读和合本、新译本、吕振中译本、当代本和文理和合本，也可查看中英对照本与圣经注释。', NULL, '/site-images/godsj-online-bible-b47f87edeee2.webp', 1, 21, '2026-12-19 11:48:02', '2026-12-19 11:48:02'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16) WHERE sites.slug='godsj-online-bible';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('godsj-online-bible', 'zh-Hant', '在線聖經網', '線上閱讀和合本、新譯本、呂振中譯本等中文聖經。', '按書卷和章節閱讀和合本、新譯本、呂振中譯本、當代本和文理和合本，也可查看中英對照本與聖經註釋。'),
  ('godsj-online-bible', 'en', 'Online Bible (godsj.cn)', 'Read several Chinese Bible translations online.', 'Browse Bible translations by book and chapter, including the Chinese Union Version, Chinese New Version, and Lü Chen-chung’s translation. The site also offers Chinese–English parallel text and Bible commentaries.') ON CONFLICT(slug,locale) DO NOTHING;

INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 254, 'only-bible', 'only.bible 在线圣经', 'only.bible', 'https://only.bible/zh/', '在线阅读和收听多个圣经译本，支持译本对照与经文搜索。', '提供简繁体中文及多种语言的圣经译本，可并排对照、搜索经文、收听有声圣经并使用读经计划。网站免费，无需注册。', '/site-logos/only-bible-d56a11221d11.webp', '/site-images/only-bible-fd2aad93b3e3.webp', 1, 22, '2026-12-19 11:48:02', '2026-12-19 11:48:02'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 5, 12, 13, 16, 18, 20) WHERE sites.slug='only-bible';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('only-bible', 'zh-Hant', 'only.bible 線上聖經', '線上閱讀和聆聽多個聖經譯本，支援譯本對照與經文搜尋。', '提供繁簡體中文及多種語言的聖經譯本，可並排對照、搜尋經文、聆聽有聲聖經並使用讀經計畫。網站免費，無需註冊。'),
  ('only-bible', 'en', 'only.bible', 'Read and listen to Bible translations, compare versions, and search Scripture.', 'Read Bible translations in Chinese and other languages, compare versions side by side, search Scripture, listen to audio Bibles, and follow reading plans. Free to use without an account.') ON CONFLICT(slug,locale) DO NOTHING;
