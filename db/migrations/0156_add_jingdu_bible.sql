UPDATE sites SET app_store_url = 'https://apps.apple.com/app/id678058498', updated_at = '2026-12-28 09:14:00', description = replace(description, '诗歌本官网下载页', 'Android 及其他平台官方下载页') WHERE slug = 'shigeben';
UPDATE site_translations SET description = replace(description, '詩歌本官方下載頁', 'Android 及其他平台官方下載頁') WHERE slug = 'shigeben' AND locale = 'zh-Hant';
UPDATE site_translations SET description = replace(description, '[download page]', '[Android and desktop download page]') WHERE slug = 'shigeben' AND locale = 'en';

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, created_at, updated_at, position)
SELECT 298, 'jingdu-bible', '精读圣经', NULL, 'https://appsky.icu/#/', NULL, '支持离线读经、经文朗读、译本对照和原文查考的圣经工具。', '精读圣经可离线阅读经文，查看注释、对照译本、查询原文词典，也能按读经计划安排每日阅读。电脑版支持经文投影和自制查经资料。前往[Android 及其他平台官方下载页](https://appsky.icu/#/bible)选择设备版本。', '/site-logos/jingdu-bible-767a4f8e1764.webp', '/site-images/jingdu-bible-5de3b34ad125.webp', '["/site-images/jingdu-bible-5de3b34ad125.webp"]', '["/site-images/jingdu-bible-5de3b34ad125.webp"]', NULL, 'https://apps.apple.com/app/id969776780', 5, '2026-12-28 09:14:00', '2026-12-28 09:14:00',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 5), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 5 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'jingdu-bible' AND c.id = 1 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'jingdu-bible' AND t.id IN (1, 12, 14, 15);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('jingdu-bible', 'zh-Hant', '精讀聖經', '支援離線讀經、經文朗讀、譯本對照和原文查考的聖經工具。', '精讀聖經可離線閱讀經文，查看註釋、對照譯本、查詢原文字典，也能按讀經計畫安排每日閱讀。電腦版支援經文投影和自製查經資料。前往[Android 及其他平台官方下載頁](https://appsky.icu/#/bible)選擇裝置版本。'),
  ('jingdu-bible', 'en', 'Jingdu Bible', 'A Chinese Bible app for offline reading, audio, parallel translations and original-language study.', 'Jingdu Bible lets you read offline, compare translations, consult commentaries and dictionaries, and follow a daily reading plan. The desktop edition supports Scripture projection and custom study materials. See the [official downloads for Android and other platforms](https://appsky.icu/#/bible).')
ON CONFLICT (slug, locale) DO NOTHING;
