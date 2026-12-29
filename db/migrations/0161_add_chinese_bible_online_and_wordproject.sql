INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 302, 'chinese-bible-online', '中文圣经在线', 'Chinese Bible Online',
  'https://www.chinesebibleonline.com/', 'https://www.chinesebibleonline.com/book/John/1?enlang=kjv',
  '阅读简繁体和合本，搜索经文，逐节对照英文 NIV 或 KJV。',
  '只记得经文里的几个字？在首页搜索框输入关键词，就能查找出处。选好书卷和章节后，点「NIV」或「KJV」，每节中文下方就会显示英文。想离线阅读，可以到[资源下载](https://www.chinesebibleonline.com/resource)保存简体或繁体的旧约、新约 PDF。',
  '/site-logos/chinese-bible-online-d60fd32115ef.webp', '/site-images/chinese-bible-online-c78023188bbd.webp',
  '["/site-images/chinese-bible-online-c78023188bbd.webp"]', '["/site-images/chinese-bible-online-bdadb11c95a2.webp"]',
  NULL, NULL, 1, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 303, 'wordproject', 'Wordproject 多语言有声圣经', 'Wordproject',
  'https://www.wordproject.org/index_chinese.htm', 'https://www.wordproject.org/index.htm',
  '边读和合本边听普通话朗读，也可以对照拼音、英文和其他语言。',
  '打开「圣经」，选好书卷和章节，点经文上方的播放键，就能跟着普通话朗读一起读。只想听经，可以直接打开[中文有声圣经](https://www.wordproject.org/bibles/audio/04_chinese/index.htm)。网站还提供拼音版和多语言对照，方便练习中文读音。安卓用户也可查看[官网离线听经应用下载页](https://www.wordproject.org/bibles/app/wpplus.htm)。',
  '/site-logos/wordproject-1351eb313883.webp', '/site-images/wordproject-95a7fe86803a.webp',
  '["/site-images/wordproject-95a7fe86803a.webp"]', '["/site-images/wordproject-b4dcb0594628.webp"]',
  'https://play.google.com/store/apps/details?id=org.wordproject.app', 'https://apps.apple.com/app/id6670559227',
  1, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'wordproject' AND c.id = 5 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE (s.slug = 'chinese-bible-online' AND t.id IN (1, 3, 12, 13))
   OR (s.slug = 'wordproject' AND t.id IN (1, 3, 5, 7, 12, 13, 14, 17));

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('chinese-bible-online', 'zh-Hant', '中文聖經在線', '閱讀簡繁體和合本，搜尋經文，逐節對照英文 NIV 或 KJV。',
   '只記得經文裡的幾個字？在首頁搜尋框輸入關鍵字，就能查找出處。選好書卷和章節後，點「NIV」或「KJV」，每節中文下方就會顯示英文。想離線閱讀，可以到[資源下載](https://www.chinesebibleonline.com/resource)儲存簡體或繁體的舊約、新約 PDF。'),
  ('chinese-bible-online', 'en', 'Chinese Bible Online', 'Read the Chinese Union Version alongside the NIV or KJV, one verse at a time.',
   'The link opens John 1 with the KJV below each Chinese verse. Select NIV to switch translations, or use 简 and 繁 to change between simplified and traditional Chinese. The menus are in Chinese. You can also [download PDF editions](https://www.chinesebibleonline.com/resource) for offline reading.'),
  ('wordproject', 'zh-Hant', 'Wordproject 多語言有聲聖經', '邊讀和合本邊聽普通話朗讀，也可以對照拼音、英文和其他語言。',
   '開啟「聖經」，選好書卷和章節，點經文上方的播放鍵，就能跟著普通話朗讀一起讀。只想聽經，可以直接開啟[中文有聲聖經](https://www.wordproject.org/bibles/audio/04_chinese/index.htm)。網站還提供拼音版和多語言對照，方便練習中文發音。Android 使用者也可查看[官網離線聽經應用程式下載頁](https://www.wordproject.org/bibles/app/wpplus.htm)。'),
  ('wordproject', 'en', 'Wordproject Audio Bible', 'Read along with Bible recordings in Mandarin, English and other languages.',
   'Choose a book and chapter, then press play above the text to hear it read aloud. For listening practice, open the [Mandarin audio Bible](https://www.wordproject.org/bibles/audio/04_chinese/index.htm). You can also compare Chinese characters with pinyin and English in the parallel Bible.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT * FROM translations WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = translations.slug)
ON CONFLICT (slug, locale) DO NOTHING;
