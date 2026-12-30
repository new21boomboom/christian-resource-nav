INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'bandu-bible', '伴读圣经', 'Bandu Bible', 'https://www.bdbible.com/index.html', NULL,
  '每日读经、灵修默想和背经练习。', '在首页读当天的经文和默想问题，或进入「圣经」按书卷阅读。想在手机上使用，可从官网「下载APP」查看下载指引。',
  '/site-logos/bandu-bible-32d1f10d4265.webp', '/site-images/bandu-bible-0451f93e1f18.webp', '["/site-images/bandu-bible-0451f93e1f18.webp"]', '["/site-images/bandu-bible-0451f93e1f18.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '圣经与查经' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 12, 14)
WHERE s.slug = 'bandu-bible' AND s.url = 'https://www.bdbible.com/index.html' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, t.id FROM sites s JOIN categories t ON t.id IN (5)
WHERE s.slug = 'bandu-bible' AND s.url = 'https://www.bdbible.com/index.html' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '伴讀聖經', '每日讀經、靈修默想和背經練習。', '在首頁讀當天的經文和默想問題，或進入「聖經」按書卷閱讀。想在手機上使用，可從官網「下載APP」查看下載指引。' FROM sites WHERE slug = 'bandu-bible' AND url = 'https://www.bdbible.com/index.html';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Bandu Bible', 'Chinese Bible reading, daily reflections and memory verses.', 'Read the daily passage and reflection question or browse the Bible by book. The Chinese website includes a Scripture memory game and mobile download instructions.' FROM sites WHERE slug = 'bandu-bible' AND url = 'https://www.bdbible.com/index.html';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'hong-kong-bible-conference', '港九培灵研经会', 'Hong Kong Bible Conference', 'https://www.youtube.com/@hkbc/videos', NULL,
  '观看历届聚会回顾、讲员介绍和研经会视频。', '本页链接到港九培灵研经会的 YouTube 频道，可按届次查找大会主题、研经会和奋兴会介绍。查阅历年资料可尝试[大会官网](https://hkbibleconference.org/)，本次核实时官网连接不稳定。',
  '/site-logos/hong-kong-bible-conference-19d884e219f5.webp', '/site-images/hong-kong-bible-conference-9edd36cb738d.webp', '["/site-images/hong-kong-bible-conference-9edd36cb738d.webp"]', '["/site-images/hong-kong-bible-conference-9edd36cb738d.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 7, 12, 17)
WHERE s.slug = 'hong-kong-bible-conference' AND s.url = 'https://www.youtube.com/@hkbc/videos' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, t.id FROM sites s JOIN categories t ON t.id IN (6)
WHERE s.slug = 'hong-kong-bible-conference' AND s.url = 'https://www.youtube.com/@hkbc/videos' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '港九培靈研經會', '觀看歷屆聚會回顧、講員介紹和研經會影片。', '本頁連結至港九培靈研經會的 YouTube 頻道，可按屆次查找大會主題、研經會和奮興會介紹。查閱歷年資料可嘗試[大會官網](https://hkbibleconference.org/)，本次核實時官網連線不穩定。' FROM sites WHERE slug = 'hong-kong-bible-conference' AND url = 'https://www.youtube.com/@hkbc/videos';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Hong Kong Bible Conference', 'Chinese conference highlights, speaker introductions and Bible study previews.', 'The conference’s YouTube channel features annual highlights and introductions to Bible studies and revival meetings. The [conference website](https://hkbibleconference.org/) was intermittently unavailable during review.' FROM sites WHERE slug = 'hong-kong-bible-conference' AND url = 'https://www.youtube.com/@hkbc/videos';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'baibaoshu', '圣经·百宝书', 'Baibaoshu', 'https://baibaoshu.net/', NULL,
  '听读圣经，查找小组和儿童聚会材料。', '个人读经可从陪读播客或适合读屏软件的听读入口开始。带领小组时，可按主题选择讨论材料和答题练习。据[常见问题](https://baibaoshu.net/faq)说明，「百宝解经」初稿主要由 AI 撰写，建议对照经文和可靠注释核查。',
  '/site-logos/baibaoshu-e2cea16a6d81.webp', '/site-images/baibaoshu-6704a5dd11df.webp', '["/site-images/baibaoshu-6704a5dd11df.webp"]', '["/site-images/baibaoshu-6704a5dd11df.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '圣经与查经' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 9, 12, 13)
WHERE s.slug = 'baibaoshu' AND s.url = 'https://baibaoshu.net/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, t.id FROM sites s JOIN categories t ON t.id IN (2)
WHERE s.slug = 'baibaoshu' AND s.url = 'https://baibaoshu.net/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '聖經·百寶書', '聽讀聖經，查找小組和兒童聚會材料。', '個人讀經可從陪讀播客或適合讀屏軟體的聽讀入口開始。帶領小組時，可按主題選擇討論材料和答題練習。據[常見問題](https://baibaoshu.net/faq)說明，「百寶解經」初稿主要由 AI 撰寫，建議對照經文和可靠註釋核查。' FROM sites WHERE slug = 'baibaoshu' AND url = 'https://baibaoshu.net/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Baibaoshu', 'Chinese audio Bible, small-group studies and children’s activities.', 'Explore Bible podcasts, a screen-reader-friendly listening mode and group activities. The [FAQ](https://baibaoshu.net/faq) says AI produces most initial drafts of the Bible commentary. Check interpretations against Scripture and trusted commentaries.' FROM sites WHERE slug = 'baibaoshu' AND url = 'https://baibaoshu.net/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'christian-renewal-ministries', '更新传道会', 'Christian Renewal Ministries', 'https://crmnj.org/zh_cn/', NULL,
  '查找中文圣经讲座、更新学院课程和《更新月刊》。', '想学习释经讲道，可从影音栏目和[更新学院](https://crmnj.org/its/goal/)开始。更新书房提供纸本书和电子书，部分出版物需购买。[更新书房 App](https://crmnj.org/crmnj-app/) 页面提供安装与使用说明。',
  '/site-logos/christian-renewal-ministries-d28e952f28e9.webp', '/site-images/christian-renewal-ministries-fc98de020b7d.webp', '["/site-images/christian-renewal-ministries-fc98de020b7d.webp"]', '["/site-images/christian-renewal-ministries-fc98de020b7d.webp"]', 'https://play.google.com/store/apps/details?id=org.crmnj.reader', 'https://apps.apple.com/us/app/id6444354605',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 8, 12, 14, 17)
WHERE s.slug = 'christian-renewal-ministries' AND s.url = 'https://crmnj.org/zh_cn/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, t.id FROM sites s JOIN categories t ON t.id IN (2, 5)
WHERE s.slug = 'christian-renewal-ministries' AND s.url = 'https://crmnj.org/zh_cn/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '更新傳道會', '查找中文聖經講座、更新學院課程和《更新月刊》。', '想學習釋經講道，可從影音欄目和[更新學院](https://crmnj.org/its/goal/)開始。更新書房提供紙本書和電子書，部分出版物需購買。[更新書房 App](https://crmnj.org/crmnj-app/) 頁面提供安裝與使用說明。' FROM sites WHERE slug = 'christian-renewal-ministries' AND url = 'https://crmnj.org/zh_cn/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Christian Renewal Ministries', 'Chinese Bible lectures, ministry training and Christian publications.', 'Explore recorded talks, [training courses](https://crmnj.org/its/goal/) and the ministry’s monthly magazine. The bookstore sells print and digital titles. See the [bookstore app page](https://crmnj.org/crmnj-app/) for installation and reading instructions.' FROM sites WHERE slug = 'christian-renewal-ministries' AND url = 'https://crmnj.org/zh_cn/';

INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'hkbu-christianity-in-china', '香港浸会大学图书馆 · 基督教在华发展史文献', 'HKBU Library · Archives on the History of Christianity in China', 'https://library.hkbu.edu.hk/collections/special-collections-archives/ahc/', 'https://library.hkbu.edu.hk/collections/special-collections-archives/ahc/',
  '查找中国基督教史料、传教士书信、旧照片和剪报。', '这份英文馆藏指南介绍十九世纪以来的教会与宣教史料。可从中查找早期书刊、幻灯片、地图和[1950 至 1976 年的报刊剪辑](https://digital.lib.hkbu.edu.hk/newsclipping/index.php)。部分馆藏尚未数字化。',
  '/site-logos/hkbu-christianity-in-china-b15478d3c6f1.webp', '/site-images/hkbu-christianity-in-china-e91926a23bb0.webp', '["/site-images/hkbu-christianity-in-china-e91926a23bb0.webp"]', '["/site-images/hkbu-christianity-in-china-e91926a23bb0.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '在线学习' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 7, 12, 17)
WHERE s.slug = 'hkbu-christianity-in-china' AND s.url = 'https://library.hkbu.edu.hk/collections/special-collections-archives/ahc/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '香港浸會大學圖書館 · 基督教在華發展史文獻', '查找中國基督教史料、傳教士書信、舊照片和剪報。', '這份英文館藏指南介紹十九世紀以來的教會與宣教史料。可從中查找早期書刊、幻燈片、地圖和[1950 至 1976 年的報刊剪輯](https://digital.lib.hkbu.edu.hk/newsclipping/index.php)。部分館藏尚未數碼化。' FROM sites WHERE slug = 'hkbu-christianity-in-china' AND url = 'https://library.hkbu.edu.hk/collections/special-collections-archives/ahc/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'HKBU Library · Archives on the History of Christianity in China', 'Missionary letters, photographs, periodicals and Chinese church history collections.', 'The library guide covers materials dating back to the nineteenth century. Follow links to digitized books, lantern slides, maps and [newspaper clippings from 1950 to 1976](https://digital.lib.hkbu.edu.hk/newsclipping/index.php). Not all holdings are online.' FROM sites WHERE slug = 'hkbu-christianity-in-china' AND url = 'https://library.hkbu.edu.hk/collections/special-collections-archives/ahc/';
