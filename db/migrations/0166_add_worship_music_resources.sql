INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 312, 'w247','小羊诗歌灵修网',NULL,'https://w247.net/',NULL,'按经文、节期和聚会主题选歌，免费下载歌词、歌谱、伴奏和投影片。','小羊诗歌由林婉容创办。准备圣餐、洗礼或婚礼时，可以按主题找歌，也可从[诗歌总目](https://w247.net/catalog/)查找曲目。网站另有粤语、闽南语诗歌和创作故事。非商业使用时，请按官网说明注明作者和出处。','/site-logos/w247-a3db85201c51.webp','/site-images/w247-bc2154968865.webp','["/site-images/w247-bc2154968865.webp"]','["/site-images/w247-bc2154968865.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 313, 'xiaocao-music','小草诗歌','Grass Music Ministry','https://www.xiaocaoshige.org/','https://www.xiaocaoshige.org/en/','按专辑查找小草的原创福音诗歌、视频和创作见证。','小草从 2004 年开始写歌，在官网分享了从实验室工作到创作福音诗歌的经历。打开[歌曲下载](https://www.xiaocaoshige.org/audios.html)，可按专辑浏览《牵我的手》《祷告》《超越苦难》等作品。','/site-logos/xiaocao-music-c7b2e2b3e68c.webp','/site-images/xiaocao-music-91107fb25ce6.webp','["/site-images/xiaocao-music-91107fb25ce6.webp"]','["/site-images/xiaocao-music-en-0ce2e6b3fd89.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 314, 'melody-of-my-heart','我心旋律','Melody of My Heart Ministry','https://www.momh.org/',NULL,'浏览《天父》《回家》《迈向锡安》等原创敬拜专辑，查询诗歌使用授权。','我心旋律是 1997 年成立于美国加州的音乐事工。首页按专辑展示诗歌，既有《大海中的道路》等早期作品，也有以以色列和耶路撒冷为主题的创作。教会或机构计划使用诗歌时，可在[版权宣告](https://www.momh.org/copyright)下载申请表。','/site-logos/melody-of-my-heart-2d557413407e.webp','/site-images/melody-of-my-heart-03c9cbea1868.webp','["/site-images/melody-of-my-heart-03c9cbea1868.webp"]','["/site-images/melody-of-my-heart-03c9cbea1868.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 315, 'fhl-hymns','信望爱诗歌音乐网',NULL,'https://music.fhl.net/',NULL,'按圣诗编号查找台语礼拜用的投影片和 MP3 伴奏。','信望爱资讯中心提供的台语圣诗资料库也收录启应文和信仰告白。已知诗歌编号时，可直接进入[投影片目录](https://ftp.fhl.net/FHL/audio/song_ppt/)或[伴奏目录](https://ftp.fhl.net/FHL/audio/taigi_psalm/)查找对应文件。官网注明音乐资料可免费复制、赠送，不得商用。','/site-logos/fhl-hymns-900b49aafc9c.webp','/site-images/fhl-hymns-21c02fce773b.webp','["/site-images/fhl-hymns-21c02fce773b.webp"]','["/site-images/fhl-hymns-21c02fce773b.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'w247' AND t.id IN (1, 12, 20)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'xiaocao-music' AND t.id IN (1, 3, 12, 20)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'melody-of-my-heart' AND t.id IN (1, 8, 12, 17)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'fhl-hymns' AND t.id IN (1, 7, 12, 13, 20);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('w247', 'zh-Hant', '小羊詩歌靈修網', '按經文、節期和聚會主題選歌，免費下載歌詞、歌譜、伴奏和投影片。', '小羊詩歌由林婉容創辦。準備聖餐、洗禮或婚禮時，可以按主題找歌，也可從[詩歌總目](https://w247.net/catalog/)查找曲目。網站另有粵語、閩南語詩歌和創作故事。非商業使用時，請按官網說明註明作者和出處。'),
  ('w247', 'en', 'W247 · Chinese Worship Songs', 'Find Chinese worship songs by theme or occasion, with lyrics, scores, backing tracks and slides.', 'Browse the [song catalog](https://w247.net/catalog/) or choose a theme such as Communion, baptism or weddings. The Chinese site also features Cantonese and Taiwanese Hokkien songs and stories behind the music. Follow the site’s attribution instructions for noncommercial use.'),
  ('xiaocao-music', 'zh-Hant', '小草詩歌', '按專輯查找小草的原創福音詩歌、影片和創作見證。', '小草從 2004 年開始寫歌，在官網分享了從實驗室工作到創作福音詩歌的經歷。開啟[歌曲下載](https://www.xiaocaoshige.org/audios.html)，可按專輯瀏覽《牽我的手》《禱告》《超越苦難》等作品。'),
  ('xiaocao-music', 'en', 'Grass Music Ministry', 'Explore Xiaocao’s original Chinese Christian songs, videos and personal testimony.', 'Xiaocao began writing Christian songs in 2004 after years of laboratory work. Read her story on the English homepage or browse the [album list](https://www.xiaocaoshige.org/en/audios.html) for titles such as Hold My Hand and You Are God. The songs are primarily in Chinese.'),
  ('melody-of-my-heart', 'zh-Hant', '我心旋律', '瀏覽《天父》《回家》《邁向錫安》等原創敬拜專輯，查詢詩歌使用授權。', '我心旋律是 1997 年成立於美國加州的音樂事工。首頁按專輯展示詩歌，既有《大海中的道路》等早期作品，也有以以色列和耶路撒冷為主題的創作。教會或機構計畫使用詩歌時，可在[版權宣告](https://www.momh.org/copyright)下載申請表。'),
  ('melody-of-my-heart', 'en', 'Melody of My Heart Ministry', 'Browse Chinese worship albums and find the ministry’s song permission form.', 'Founded in California in 1997, Melody of My Heart publishes original Chinese worship music, including albums about Israel and Jerusalem. Browse the album covers on the Chinese homepage or visit the [permissions page](https://www.momh.org/copyright) for the ministry’s application form.'),
  ('fhl-hymns', 'zh-Hant', '信望愛詩歌音樂網', '按聖詩編號查找台語禮拜用的投影片和 MP3 伴奏。', '信望愛資訊中心提供的台語聖詩資料庫也收錄啟應文和信仰告白。已知詩歌編號時，可直接進入[投影片目錄](https://ftp.fhl.net/FHL/audio/song_ppt/)或[伴奏目錄](https://ftp.fhl.net/FHL/audio/taigi_psalm/)查找對應檔案。官網註明音樂資料可免費複製、贈送，不得商用。'),
  ('fhl-hymns', 'en', 'FHL Taiwanese Hymns', 'Find Taiwanese Hokkien hymn slides and MP3 accompaniments by hymn number.', 'FHL provides worship materials in Taiwanese Hokkien, including responsive readings and creeds. Use the hymn number to find matching files in the [slide directory](https://ftp.fhl.net/FHL/audio/song_ppt/) and [accompaniment directory](https://ftp.fhl.net/FHL/audio/taigi_psalm/). The music is for noncommercial use.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
