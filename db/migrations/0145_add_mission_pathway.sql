-- Add the official Mission Pathway website and mobile app links.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, created_at, updated_at, position)
SELECT 281, 'mission-pathway', '宣教日引', 'Mission Pathway', 'https://www.cross-roads.org/', 'https://cross-roads.org/eng/', '万民福音使团出版的宣教代祷与灵修季刊，提供每日阅读、音频与手机应用。', '《宣教日引》由万民福音使团出版，按月介绍不同地区及族群，提供每日灵修、代祷文章、PDF 季刊和音频。可从[官方 App 下载说明](https://www.cross-roads.org/mp-intro.php#app)选择 iOS 或 Android，也可直接在网页上阅读。', '/site-logos/mission-pathway-1dd09e54643c.webp', '/site-images/mission-pathway-da05ef4459d1.webp', '["/site-images/mission-pathway-da05ef4459d1.webp"]', '["/site-images/mission-pathway-en-6d3e8afe410b.webp"]', 'https://play.google.com/store/apps/details?id=com.subsplashconsulting.s_XZ9V46', 'https://apps.apple.com/app/id1579968532', 6, '2026-12-25 13:07:00', '2026-12-25 13:07:00',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'mission-pathway' AND c.id = 5 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'mission-pathway' AND t.id IN (1, 3, 11, 12, 14, 16, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('mission-pathway', 'zh-Hant', '宣教日引', '萬民福音使團出版的宣教代禱與靈修季刊，提供每日閱讀、語音與手機應用程式。', '《宣教日引》由萬民福音使團出版，按月介紹不同地區及族群，提供每日靈修、代禱文章、PDF 季刊和語音。可從[官方 App 下載說明](https://www.cross-roads.org/mp-intro.php#app)選擇 iOS 或 Android，也可直接在網頁閱讀。'),
  ('mission-pathway', 'en', 'Mission Pathway', 'Daily mission prayer and devotional resources from Crossroads Publications.', 'Mission Pathway publishes daily prayer guides and devotionals focused on people groups around the world. Read online or browse the PDF editions. The [official app information](https://www.cross-roads.org/mp-intro.php#app) is in Chinese and links to the Chinese-language app on iOS and Android.')
ON CONFLICT (slug, locale) DO NOTHING;
