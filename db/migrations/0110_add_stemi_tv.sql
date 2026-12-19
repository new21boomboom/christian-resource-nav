INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,availability_status,mainland_access_status,featured,published,created_at,updated_at)
SELECT 252, 'stemi-tv', '唐崇荣国际布道团 · STEMI TV', 'STEMI TV', 'https://stemi.tv/', '观看唐崇荣牧师的讲经、布道会、专题讲座和要理问答录像。', '唐崇荣国际布道团的视频平台，收录唐崇荣牧师的讲经、布道会、专题讲座和要理问答。可按系列观看《罗马书》《约翰福音》等讲道，网站提供简体中文、繁体中文和英文等界面。', '/site-logos/stemi-tv-d8b8fe0dedc2.webp', '/site-images/stemi-tv-727f3a7b7d35.webp', 6, 37, 'UNTESTED', 'UNTESTED', 0, 1, '2026-12-19 05:03:31', '2026-12-19 05:03:31'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=6) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 5, 12, 16, 17) WHERE sites.slug='stemi-tv';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
('stemi-tv', 'zh-Hant', '唐崇榮國際佈道團 · STEMI TV', '觀看唐崇榮牧師的講經、佈道會、專題講座和要理問答影片。', '唐崇榮國際佈道團的影音平台，收錄唐崇榮牧師的講經、佈道會、專題講座和要理問答。可按系列觀看《羅馬書》《約翰福音》等講道，網站提供繁體中文、簡體中文和英文等介面。'),
('stemi-tv', 'en', 'STEMI TV', 'Watch Stephen Tong’s Bible expositions, evangelistic meetings, talks, and catechism sessions.', 'The video platform of Stephen Tong Evangelistic Ministries International archives Stephen Tong’s Bible expositions, evangelistic meetings, talks, and catechism sessions. Browse sermon series such as Romans and the Gospel of John. The site offers Chinese, English and other interface languages.') ON CONFLICT(slug,locale) DO NOTHING;
