-- Retain the website's identity and the app's slot in Apps & Software.
UPDATE sites SET short_description = '华语基督徒社区，可在网页或 App 上读经、记听道笔记、分享灵修心得。',
  description = 'H.Land 是华语基督徒的线上社区。你可以阅读电子圣经，记录祷告和听道笔记，也可以在佳美论坛参与讨论、分享灵修心得。彩虹事工推出的 H.Land App 支持 iPhone 和 Android 手机。',
  google_play_url = 'https://play.google.com/store/apps/details?id=com.hland', app_store_url = 'https://apps.apple.com/hk/app/h-land/id1607309110',
  image_paths = json_array(image_path, '/site-images/h-land-app.webp'), updated_at = CURRENT_TIMESTAMP
WHERE slug = 'h-land';

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.id = 5 WHERE s.slug = 'h-land';
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.tag_id FROM sites s JOIN sites a ON a.slug = 'h-land-app'
JOIN site_tags t ON t.site_id = a.id WHERE s.slug = 'h-land';

UPDATE site_translations SET short_description = '華語基督徒社群，可在網頁或 App 上讀經、記聽道筆記、分享靈修心得。',
  description = 'H.Land 是華語基督徒的線上社群。你可以閱讀電子聖經，記錄禱告和聽道筆記，也可以在佳美論壇參與討論、分享靈修心得。彩虹事工推出的 H.Land App 支援 iPhone 和 Android 手機。'
WHERE slug = 'h-land' AND locale = 'zh-Hant';
UPDATE site_translations SET short_description = 'A Chinese-speaking Christian community for Bible reading, sermon notes and discussions on the web and in the app.',
  description = 'Read the Bible, keep a prayer journal and take sermon notes on H.Land. The Jiamei Forum is a place to share reflections and discuss Scripture with other Chinese-speaking Christians. Rainbow Message International Ministry also publishes the H.Land app for iPhone and Android.'
WHERE slug = 'h-land' AND locale = 'en';

UPDATE categories SET site_order = (
  SELECT json_group_array(CASE WHEN value = 132 THEN 79 ELSE value END) FROM json_each(site_order)
) WHERE id = 5 AND site_order IS NOT NULL AND EXISTS (SELECT 1 FROM sites WHERE id = 79 AND slug = 'h-land')
  AND EXISTS (SELECT 1 FROM sites WHERE id = 132 AND slug = 'h-land-app')
  AND NOT EXISTS (SELECT 1 FROM json_each(site_order) WHERE value = 79);
UPDATE site_settings SET home_site_order = (
  SELECT json_group_array(value) FROM json_each(home_site_order) WHERE value <> 132
) WHERE home_site_order IS NOT NULL AND EXISTS (SELECT 1 FROM sites WHERE id = 132 AND slug = 'h-land-app');

UPDATE resource_comments SET site_id = (SELECT id FROM sites WHERE slug = 'h-land')
WHERE site_id = (SELECT id FROM sites WHERE slug = 'h-land-app') AND EXISTS (SELECT 1 FROM sites WHERE slug = 'h-land');
UPDATE sites SET published = 0, deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'h-land-app' AND EXISTS (SELECT 1 FROM sites WHERE slug = 'h-land');
