INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'laizhuangbei', '来装备', 'Lai Zhuang Bei', 'https://laizhuangbei.com/', NULL,
  '按主题查找中文神学课程、归正信仰书籍和有声书。', '来装备把神学课程分为神学、旧约、新约、实践和植堂五类。想读一本书，可以从「归正图书馆」按主题查找；想每天学一点，可以看看首页的「每日学习」。另有[来装备吧](https://nav.laizhuangbei.com/)，按用途整理了释经工具、教会历史、敬拜赞美和在家教育等网站。',
  '/site-logos/laizhuangbei-f1e620d565bd.webp', '/site-images/laizhuangbei-7040b832baa5.webp', '["/site-images/laizhuangbei-7040b832baa5.webp"]', '["/site-images/laizhuangbei-7040b832baa5.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12)
WHERE s.slug = 'laizhuangbei' AND s.url = 'https://laizhuangbei.com/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '來裝備', '按主題查找中文神學課程、歸正信仰書籍和有聲書。', '來裝備把神學課程分為神學、舊約、新約、實踐和植堂五類。想讀一本書，可以從「歸正圖書館」按主題查找；想每天學一點，可以看看首頁的「每日學習」。另有[來裝備吧](https://nav.laizhuangbei.com/)，按用途整理了釋經工具、教會歷史、敬拜讚美和在家教育等網站。' FROM sites WHERE slug = 'laizhuangbei' AND url = 'https://laizhuangbei.com/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Lai Zhuang Bei', 'Chinese theology courses, Reformed books and audiobooks organized by topic.', 'Browse courses on theology, the Old and New Testaments, ministry and church planting. The Reformed library groups books by subject, while the homepage offers daily readings. For more Chinese resources, [Lai Zhuang Bei Directory](https://nav.laizhuangbei.com/) lists Bible study tools and sites on church history, worship and homeschooling.' FROM sites WHERE slug = 'laizhuangbei' AND url = 'https://laizhuangbei.com/';
