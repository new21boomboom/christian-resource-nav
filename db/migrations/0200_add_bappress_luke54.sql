INSERT INTO sites (slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, app_store_url, google_play_url, category_id, position)
SELECT 'bappress', '浸信会出版社', 'Chinese Baptist Press', 'https://bappress.org/',
  '查找中文基督教书籍、儿童主日学教材和小组门徒训练用书。',
  '浸信会出版社的前身是1899年在广州创立的美华浸会书局，现为香港的非牟利基督教出版机构。为儿童主日学备课，可以先看[主题式圣经课程](https://bappress.org/course/intro)和[互动教材](https://bappress.org/course/games)。查找查经、神学或灵修书籍，可到[网上书店](https://shop.bappress.org/)选购，也可浏览[免费电子书](https://bappress.org/download/ebooks)。',
  '/site-logos/bappress-ae1f7edd4a52.webp', '/site-images/bappress-8338db1df63b.webp', '["/site-images/bappress-8338db1df63b.webp"]', '["/site-images/bappress-8338db1df63b.webp"]',
  NULL, NULL, c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '媒体与社区' AND c.enabled = 1
  AND NOT EXISTS (SELECT 1 FROM sites WHERE url LIKE '%bappress.org%')
ON CONFLICT(slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 7, 12, 16, 17, 21)
WHERE s.slug = 'bappress' AND s.url = 'https://bappress.org/' AND t.enabled = 1;

INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '浸信會出版社', '查找中文基督教書籍、兒童主日學教材和小組門徒訓練用書。',
  '浸信會出版社的前身是1899年在廣州創立的美華浸會書局，現為香港的非牟利基督教出版機構。為兒童主日學備課，可以先看[主題式聖經課程](https://bappress.org/course/intro)和[互動教材](https://bappress.org/course/games)。查找查經、神學或靈修書籍，可到[網上書店](https://shop.bappress.org/)選購，也可瀏覽[免費電子書](https://bappress.org/download/ebooks)。'
FROM sites WHERE slug = 'bappress' AND url = 'https://bappress.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Chinese Baptist Press', 'Chinese books for Bible study, Sunday school and small-group discipleship.',
  'This Hong Kong nonprofit publisher traces its roots to Guangzhou in 1899. Teachers can explore the [Bible curriculum](https://bappress.org/course/intro) and [interactive materials](https://bappress.org/course/games). Browse the [online bookstore](https://shop.bappress.org/) for Chinese commentaries and devotional books, or download selected [free e-books](https://bappress.org/download/ebooks).'
FROM sites WHERE slug = 'bappress' AND url = 'https://bappress.org/';

INSERT INTO sites (slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, app_store_url, google_play_url, category_id, position)
SELECT 'luke54', '水深之处福音网', '水深之處 · Luke54', 'https://www.luke54.org/',
  '阅读信仰问答和个人见证，收听《可听的耳》，用手机离线读文章。',
  '水深之处用生活故事、见证和影音分享基督信仰。初次接触福音，可以从[七天认识信仰](https://www.luke54.org/explore)开始，每天读一个关于人生、神与耶稣的问题。喜欢听节目，可以收听播客[《可听的耳》](https://www.luke54.org/podcast)。[官方 App](https://www.luke54.org/app)提供每日金句，也可以收藏文章离线阅读。',
  '/site-logos/luke54-38305099ad4a.webp', '/site-images/luke54-afd7391edaa4.webp', '["/site-images/luke54-afd7391edaa4.webp"]', '["/site-images/luke54-afd7391edaa4.webp"]',
  'https://apps.apple.com/app/id6838204903', 'https://play.google.com/store/apps/details?id=org.luke54.reader', c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '媒体与社区' AND c.enabled = 1
  AND NOT EXISTS (SELECT 1 FROM sites WHERE url LIKE '%luke54.org%')
ON CONFLICT(slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 7, 12, 14, 16, 20)
WHERE s.slug = 'luke54' AND s.url = 'https://www.luke54.org/' AND t.enabled = 1;

INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '水深之處福音網', '閱讀信仰問答和個人見證，收聽《可聽的耳》，用手機離線讀文章。',
  '水深之處用生活故事、見證和影音分享基督信仰。初次接觸福音，可以從[七天認識信仰](https://www.luke54.org/explore)開始，每天讀一個關於人生、神與耶穌的問題。喜歡聽節目，可以收聽 Podcast [《可聽的耳》](https://www.luke54.org/podcast)。[官方 App](https://www.luke54.org/app)提供每日金句，也可以收藏文章離線閱讀。'
FROM sites WHERE slug = 'luke54' AND url = 'https://www.luke54.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Luke54', 'Read personal testimonies in Chinese, explore questions about faith or listen to the Luke54 podcast.',
  'Start with the [seven-day introduction to Christianity](https://www.luke54.org/explore), which explores one question each day about life, God and Jesus. Luke54 also publishes personal stories and a [Chinese podcast](https://www.luke54.org/podcast). The [official app](https://www.luke54.org/app) offers daily Bible verses and offline reading for saved articles.'
FROM sites WHERE slug = 'luke54' AND url = 'https://www.luke54.org/';

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = 'APP与软件' AND c.enabled = 1
WHERE s.slug = 'luke54' AND s.url = 'https://www.luke54.org/';
