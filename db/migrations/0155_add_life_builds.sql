INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, created_at, updated_at, position)
SELECT 297, 'life-builds', '智慧圣经 · 生命建造', 'LifeBuild – Chinese Bible', 'https://life-builds.com/', NULL, '在线阅读中文圣经，查阅注解、串珠和百科，按计划读经打卡。', '生命建造的智慧圣经把书卷目录、经文和研读资料放在同一页。选择书卷和章节后，可点选经文查看注解、串珠与百科，也可以跟着读经计划记录进度。手机用户可从[官方下载页](https://life-builds.com/resource/app/)获取 iOS 或 Android 应用。', '/site-logos/life-builds-3c49bed5c0d1.webp', '/site-images/life-builds-3f3faf5c5517.webp', '["/site-images/life-builds-3f3faf5c5517.webp"]', '["/site-images/life-builds-3f3faf5c5517.webp"]', 'https://play.google.com/store/apps/details?id=com.lifebuild.mobile_app', 'https://apps.apple.com/app/id6759809650', 1, '2026-12-28 07:15:00', '2026-12-28 07:15:00',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'life-builds' AND c.id = 5 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'life-builds' AND t.id IN (1, 12, 13, 14);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('life-builds', 'zh-Hant', '智慧聖經 · 生命建造', '線上閱讀中文聖經，查閱註解、串珠和百科，按計畫讀經打卡。', '生命建造的智慧聖經將書卷目錄、經文和研讀資料放在同一頁。選擇書卷和章節後，可點選經文查看註解、串珠與百科，也可以跟著讀經計畫記錄進度。手機使用者可從[官方下載頁](https://life-builds.com/resource/app/)取得 iOS 或 Android 應用程式。'),
  ('life-builds', 'en', 'LifeBuild – Chinese Bible', 'Read the Bible in Chinese with verse notes, cross-references, encyclopedia entries and reading plans.', 'LifeBuild displays the book list, Scripture and study materials side by side. Choose a chapter and select a verse to explore notes, cross-references and encyclopedia entries, or follow a reading plan and track your progress. The [official download page](https://life-builds.com/resource/app/) provides links to the iOS and Android apps.')
ON CONFLICT (slug, locale) DO NOTHING;
