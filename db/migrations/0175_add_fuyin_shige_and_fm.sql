INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, featured, position)
SELECT 328, 'fuyin-shige', '福音诗歌', 'Fuyin Shige', 'https://web.fuyinshige.com/', '在线听经典与现代赞美诗，按歌名、歌手或歌单搜索。', '福音诗歌网页版可以直接听歌，也能浏览诗歌本和视频。想找一首熟悉的诗歌，可以搜歌名或歌手。准备小组敬拜时，可用手机应用查看歌词、简谱和五线谱。

[福音诗歌应用下载](https://www.fytvapp.com/index.html#fuyin-sg)', '/site-logos/fuyin-shige-8e7c83df2dbf.webp', '/site-images/fuyin-shige-eebf88b921a2.webp', '["/site-images/fuyin-shige-eebf88b921a2.webp"]', '["/site-images/fuyin-shige-eebf88b921a2.webp"]', 'https://play.google.com/store/apps/details?id=fuyinshige.com', 'https://apps.apple.com/us/app/%E7%A6%8F%E9%9F%B3%E8%AF%97%E6%AD%8C/id1599762137',
  7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, featured, position)
SELECT 329, 'fuyin-fm', '福音FM', 'Fuyin FM', 'https://www.fytvapp.com/fm.html', '收听中文圣经朗读、信仰课程和有声书。', '福音FM 是一款中文基督教音频应用。想听经文，可以从圣经朗读开始。想跟着一个主题学习，可以在「探索」里查找课程或有声书，打开专辑后按集收听。官网提供安卓和 iOS 下载入口。', '/site-logos/fuyin-fm-e192bbdfaf7b.webp', '/site-images/fuyin-fm-75b102e486ff.webp', '["/site-images/fuyin-fm-75b102e486ff.webp"]', '["/site-images/fuyin-fm-75b102e486ff.webp"]', 'https://play.google.com/store/apps/details?id=fm.fuyin.android', 'https://apps.apple.com/us/app/%E7%A6%8F%E9%9F%B3fm/id6444459229',
  6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s CROSS JOIN categories c
WHERE s.slug IN ('fuyin-shige', 'fuyin-fm') AND c.id = 5 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE (s.slug = 'fuyin-shige' AND t.id IN (1, 12, 14, 16, 20))
   OR (s.slug = 'fuyin-fm' AND t.id IN (1, 14, 16, 20));

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('fuyin-shige', 'zh-Hant', '福音詩歌', '線上聆聽經典與現代讚美詩，按歌名、歌手或歌單搜尋。', '福音詩歌網頁版可以直接聽歌，也能瀏覽詩歌本和影片。想找一首熟悉的詩歌，可以搜尋歌名或歌手。準備小組敬拜時，可用手機應用程式查看歌詞、簡譜和五線譜。

[福音詩歌應用程式下載](https://www.fytvapp.com/index.html#fuyin-sg)'),
  ('fuyin-shige', 'en', 'Fuyin Shige', 'Browse Chinese hymns and worship music by song, artist or playlist.', 'Listen to traditional Chinese hymns and contemporary worship music in the browser. Search by song title or artist, or browse hymnals and videos. The mobile app also displays lyrics, numbered notation and staff notation.

[Download the app (Chinese)](https://www.fytvapp.com/index.html#fuyin-sg)'),
  ('fuyin-fm', 'zh-Hant', '福音FM', '收聽中文聖經朗讀、信仰課程和有聲書。', '福音FM 是一款中文基督教音訊應用程式。想聽經文，可以從聖經朗讀開始。想跟著一個主題學習，可以在「探索」裡尋找課程或有聲書，開啟專輯後按集收聽。官網提供 Android 和 iOS 下載入口。'),
  ('fuyin-fm', 'en', 'Fuyin FM', 'Listen to Bible readings, Christian teaching and audiobooks in Chinese.', 'Fuyin FM is a Chinese-language audio app for Android and iOS. Listen to Scripture readings or use the Explore tab to find a course or audiobook and choose an episode. The download page is in Chinese.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
