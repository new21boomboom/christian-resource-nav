UPDATE sites
SET published = 0, deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'pct-new-eyes' AND deleted_at IS NULL;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, position)
SELECT 266, 'presbyterian-church-in-taiwan', '台湾基督长老教会总会', 'The Presbyterian Church in Taiwan', 'https://www.pct.org.tw/', '介绍台湾基督长老教会的历史与事工，提供总会消息和教会查询。', '台湾基督长老教会总会官网介绍教会的历史、传道、教育及社会服务，也发布总会与各项事工的消息。可通过官网的[找教会](https://www.pct.org.tw/look4church.aspx)查询各地堂会。', '/site-logos/presbyterian-church-in-taiwan-43ab887f0d6f.webp', '/site-images/presbyterian-church-in-taiwan-d1217ea8b575.webp',
  json_array('/site-images/presbyterian-church-in-taiwan-d1217ea8b575.webp'), 3, (SELECT COALESCE(MAX(position), -1) + 1 FROM sites WHERE category_id = 3)
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17)
WHERE sites.slug = 'presbyterian-church-in-taiwan';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('presbyterian-church-in-taiwan', 'zh-Hant', '台灣基督長老教會總會', '介紹台灣基督長老教會的歷史與事工，提供總會消息和教會查詢。', '台灣基督長老教會總會官網介紹教會的歷史、傳道、教育及社會服務，也發布總會與各項事工的消息。可透過官網的[找教會](https://www.pct.org.tw/look4church.aspx)查詢各地堂會。'),
  ('presbyterian-church-in-taiwan', 'en', 'The Presbyterian Church in Taiwan', 'The General Assembly website offers news, ministry information, and a church directory.', 'The official website of the General Assembly of the Presbyterian Church in Taiwan introduces the church’s history, mission, education, and social services. Its [church directory](https://www.pct.org.tw/look4church.aspx) helps visitors find local congregations.')
ON CONFLICT (slug, locale) DO NOTHING;
