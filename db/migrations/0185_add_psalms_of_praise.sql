INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'psalms-of-praise', '中英文赞美诗排行榜', 'Psalms of Praise', 'https://chinasundayschool.wpcomstaging.com/', NULL,
  '按语言和主题找诗歌，浏览中英文赞美诗榜单和主日学儿歌。', '想找一首熟悉的诗歌，可以从歌曲目录或排行榜查起。网站还分别整理了[中文赞美诗](https://chinasundayschool.wpcomstaging.com/chinese-hymns/)、[英文圣诗](https://chinasundayschool.wpcomstaging.com/english-hymns/)和[儿童诗歌](https://chinasundayschool.wpcomstaging.com/childrens-hymns/)。为小组或主日学选歌时，也可以按主题浏览。',
  '/site-logos/psalms-of-praise-41f29e5e6de4.webp', '/site-images/psalms-of-praise-70abe0213c79.webp', '["/site-images/psalms-of-praise-70abe0213c79.webp"]', '["/site-images/psalms-of-praise-6a8cc2168c9b.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '赞美诗歌' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 12)
WHERE s.slug = 'psalms-of-praise' AND s.url = 'https://chinasundayschool.wpcomstaging.com/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '中英文讚美詩排行榜', '按語言和主題找詩歌，瀏覽中英文讚美詩榜單和主日學兒歌。', '想找一首熟悉的詩歌，可以從歌曲目錄或排行榜查起。網站還分別整理了[中文讚美詩](https://chinasundayschool.wpcomstaging.com/chinese-hymns/)、[英文聖詩](https://chinasundayschool.wpcomstaging.com/english-hymns/)和[兒童詩歌](https://chinasundayschool.wpcomstaging.com/childrens-hymns/)。為小組或主日學選歌時，也可以按主題瀏覽。' FROM sites WHERE slug = 'psalms-of-praise' AND url = 'https://chinasundayschool.wpcomstaging.com/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Psalms of Praise', 'Browse Chinese and English hymn charts, worship songs and Sunday school music.', 'Look up a familiar hymn in the song index or browse the charts. The site has separate collections of [Chinese hymns](https://chinasundayschool.wpcomstaging.com/chinese-hymns/), [English hymns](https://chinasundayschool.wpcomstaging.com/english-hymns/) and [children’s songs](https://chinasundayschool.wpcomstaging.com/childrens-hymns/). You can also browse by theme when choosing songs for a small group or Sunday school.' FROM sites WHERE slug = 'psalms-of-praise' AND url = 'https://chinasundayschool.wpcomstaging.com/';
