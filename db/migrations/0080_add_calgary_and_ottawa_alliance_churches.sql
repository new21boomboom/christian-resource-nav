-- Add the Calgary Chinese and Ottawa Mandarin Alliance churches.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 188, 'calgary-chinese-alliance-church', '卡城华人宣道会（北宣）', 'Calgary Chinese Alliance Church', 'https://ccac.life/chs-home', '加拿大卡尔加里的华人教会，提供国语崇拜、讲道和团契资讯。', '官网设有简体中文、繁体中文和英文入口，可查阅国语崇拜安排、讲道、圣经教导和团契活动。', '/site-logos/calgary-chinese-alliance-church.png', '/site-images/calgary-chinese-alliance-church.webp', c.id, 46, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'calgary-chinese-alliance-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('calgary-chinese-alliance-church', 'zh-Hant', '卡城華人宣道會（北宣）', '加拿大卡加利的華人教會，提供國語崇拜、講道和團契資訊。', '官網設有簡體中文、繁體中文和英文入口，可查閱國語崇拜安排、講道、聖經教導和團契活動。'),
('calgary-chinese-alliance-church', 'en', 'Calgary Chinese Alliance Church', 'A Chinese church in Calgary, Canada, with information on Mandarin worship, sermons, and fellowship groups.', 'The website is available in Simplified Chinese, Traditional Chinese, and English. It shares Mandarin worship schedules, sermons, Bible teaching, and fellowship activities.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 189, 'ottawa-mandarin-alliance-church', '渥太华国语宣道会', 'Ottawa Mandarin Alliance Church', 'https://www.ottawamandarinalliance.ca/', '加拿大渥太华的国语教会，提供主日聚会安排、证道、团契与读经计划。', '官网可查阅国语主日崇拜和主日课程的安排，也可浏览主日证道、团契小组、教会活动与每日读经计划。', '/site-logos/ottawa-mandarin-alliance-church.png', '/site-images/ottawa-mandarin-alliance-church.webp', c.id, 47, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 16, 17) WHERE sites.slug = 'ottawa-mandarin-alliance-church';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('ottawa-mandarin-alliance-church', 'zh-Hant', '渥太華國語宣道會', '加拿大渥太華的國語教會，提供主日聚會安排、證道、團契與讀經計畫。', '官網可查閱國語主日崇拜和主日課程的安排，也可瀏覽主日證道、團契小組、教會活動與每日讀經計畫。'),
('ottawa-mandarin-alliance-church', 'en', 'Ottawa Mandarin Alliance Church', 'A Mandarin-speaking church in Ottawa, Canada, with Sunday service schedules, sermons, fellowship groups, and Bible reading plans.', 'The website lists Mandarin Sunday worship and class schedules, sermons, fellowship groups, church events, and a daily Bible reading plan.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
