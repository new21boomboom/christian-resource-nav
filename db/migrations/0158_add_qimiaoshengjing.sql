INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, created_at, updated_at, position)
SELECT 300, 'qimiaoshengjing', '今日传真 · 圣经串珠', NULL, 'https://www.qimiaoshengjing.com/chuanzhu.aspx', 'https://www.qimiaoshengjing.com/kjvchuanzhu.aspx', '按书卷和章节阅读经文，点选「串珠」查看相关经节，支持中文和英文 KJV。', '打开中文串珠页，先选书卷，再点章号。经文中标有「串珠」的地方可以展开查看相关经节。复习一段经文时，可以先读上下文，再沿着串珠对照其他书卷的用词。需要查英文时，在「注释与字义」中选择「英文串珠」。', '/site-logos/qimiaoshengjing-50fc5240db53.webp', '/site-images/qimiaoshengjing-2a6e95807856.webp', '["/site-images/qimiaoshengjing-2a6e95807856.webp"]', '["/site-images/qimiaoshengjing-0ab76e4f90f3.webp"]', NULL, NULL, 1, '2026-12-28 11:25:38', '2026-12-28 11:25:38',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'qimiaoshengjing' AND t.id IN (1, 3, 12, 13);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('qimiaoshengjing', 'zh-Hant', '今日傳真 · 聖經串珠', '按書卷和章節閱讀經文，點選「串珠」查看相關經節，支援中文和英文 KJV。', '開啟中文串珠頁，先選書卷，再點章號。經文中標有「串珠」的地方可以展開查看相關經節。複習一段經文時，可以先讀上下文，再沿著串珠對照其他書卷的用詞。需要查英文時，在「註釋與字義」中選擇「英文串珠」。'),
  ('qimiaoshengjing', 'en', 'Bible Cross-References (今日传真)', 'Read the King James Version with inline cross-references and a Chinese navigation menu.', 'Choose a book in the Chinese drop-down menu, then select a chapter number. Open the buttons marked 串珠 to explore related verses. The English entry opens the KJV text; the menus and book names remain in Chinese.')
ON CONFLICT (slug, locale) DO NOTHING;
