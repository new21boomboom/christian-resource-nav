-- Add the H.Land mobile app and its verified store links.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, google_play_url, app_store_url, category_id, position, created_at, updated_at)
SELECT 132, 'h-land-app', 'H.Land App', NULL, 'https://h.land/blog/11641', 'H.Land 社区的手机应用，提供圣经阅读、祷告、灵修、听道笔记和论坛交流。', 'H.Land App 由彩虹事工（Rainbow Message International Ministry）发布，方便在手机上阅读圣经、记录祷告和听道笔记、浏览文章及参与佳美论坛交流。可使用下方的商店入口下载，也可到[H.Land 网页版](https://h.land/)浏览社区。', '/site-logos/h-land-app.png', '/site-images/h-land-app.webp', 'https://play.google.com/store/apps/details?id=com.hland', 'https://apps.apple.com/hk/app/h-land/id1607309110',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0), '2026-12-06 07:48:43', '2026-12-06 07:48:43'
FROM categories c WHERE c.id = 5
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'h-land-app' AND t.id IN (1, 14, 16, 20);

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
  ('h-land-app', 'zh-Hant', 'H.Land App', 'H.Land 社群的手機應用程式，提供聖經閱讀、禱告、靈修、聽道筆記及論壇交流。', 'H.Land App 由彩虹事工（Rainbow Message International Ministry）發佈，方便在手機上閱讀聖經、記錄禱告和聽道筆記、瀏覽文章及參與佳美論壇交流。可使用下方的商店入口下載，亦可到[H.Land 網頁版](https://h.land/)瀏覽社群。'),
  ('h-land-app', 'en', 'H.Land App', 'A Chinese-language Christian community app with Bible reading, prayer, devotionals, sermon notes, and forums.', 'Published by Rainbow Message International Ministry, the H.Land App lets you read Scripture, keep prayer and sermon notes, browse articles, and join forum discussions from your phone. Use the store links below to get the app, or explore the community on the [H.Land website](https://h.land/).')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description
FROM copy WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO NOTHING;
