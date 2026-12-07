-- Add three Bangkok churches and one Chiang Mai church with Chinese-language services.
WITH new_sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at) AS (
  VALUES
  (136, 'bangkok-grace-baptist-church', '曼谷浸信会怀恩堂', 'Grace Baptist Church', 'https://www.webofgrace.com/', '曼谷素坤逸一带的浸信会教会，设有普通话和泰语联合主日崇拜。', '浸信会怀恩堂位于曼谷素坤逸 19 巷，靠近 BTS Asok 与 MRT Sukhumvit。官网发布泰文和中文的主日周报，可查阅普通话与泰语联合崇拜的安排。聚会地点和联络方式见[官网联络页](https://www.webofgrace.com/contact-us)。', '/site-logos/bangkok-grace-baptist-church.png', '/site-images/bangkok-grace-baptist-church.webp', 3, 32, '2026-12-07 02:39:28', '2026-12-07 02:39:28'),
  (137, 'bangkok-sapan-luang-church', '曼谷黄桥礼拜堂', 'Sapan Luang Church', 'https://sapanluang.org/splc/', '曼谷 Bang Rak 区的教会，设有普通话和潮州话崇拜。', '黄桥礼拜堂位于曼谷 Bang Rak 区拉玛四世路 586 号，属泰国基督教总会第七区。教会设有普通话及潮州话崇拜，可在[崇拜事工页](https://sapanluang.org/splc/?page_id=550)查阅中文崇拜周报，并通过[联络页](https://sapanluang.org/splc/?page_id=29)确认聚会安排。', '/site-logos/bangkok-sapan-luang-church.png', '/site-images/bangkok-sapan-luang-church.webp', 3, 33, '2026-12-07 02:39:28', '2026-12-07 02:39:28'),
  (138, 'bangkok-sathorn-church', '曼谷沙吞礼拜堂', 'Sathorn Church', 'https://www.sathornchurch.net/', '曼谷沙吞路上的教会，设有粤语崇拜、粤语成人主日学和团契。', '沙吞礼拜堂属泰国基督教总会第七区，位于 274 Sathorn Nuea Road。官网[聚会页](https://www.sathornchurch.net/services)列有粤语崇拜、粤语成人主日学和团契。可在[教会历史页](https://www.sathornchurch.net/history)阅读教会沿革和信仰告白。', '/site-logos/bangkok-sathorn-church.png', '/site-images/bangkok-sathorn-church.webp', 3, 34, '2026-12-07 02:39:28', '2026-12-07 02:39:28'),
  (139, 'chiang-mai-christian-fellowship', '清迈基督徒团契', 'Chiang Mai Christian Fellowship', 'https://chiangmaifellowship.org/chinese/', '清迈的国际教会，主日崇拜提供普通话翻译。', '清迈基督徒团契（CCF）是一间国际教会。中文事工页列明主日上午 10 点崇拜提供中文翻译，并介绍儿童主日学和青少年团契。聚会信息及教会背景可在[教会介绍](https://chiangmaifellowship.org/about-us/)查阅。', '/site-logos/chiang-mai-christian-fellowship.png', '/site-images/chiang-mai-christian-fellowship.webp', 3, 35, '2026-12-07 02:39:28', '2026-12-07 02:39:28')
)
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at FROM new_sites
WHERE EXISTS (SELECT 1 FROM categories WHERE categories.id = new_sites.category_id)
ON CONFLICT (slug) DO NOTHING;

WITH resource_tags (slug, tag_id) AS (
  VALUES
  ('bangkok-grace-baptist-church', 1),
  ('bangkok-grace-baptist-church', 5),
  ('bangkok-grace-baptist-church', 10),
  ('bangkok-grace-baptist-church', 12),
  ('bangkok-grace-baptist-church', 17),
  ('bangkok-sapan-luang-church', 1),
  ('bangkok-sapan-luang-church', 5),
  ('bangkok-sapan-luang-church', 10),
  ('bangkok-sapan-luang-church', 12),
  ('bangkok-sapan-luang-church', 17),
  ('bangkok-sathorn-church', 1),
  ('bangkok-sathorn-church', 3),
  ('bangkok-sathorn-church', 5),
  ('bangkok-sathorn-church', 10),
  ('bangkok-sathorn-church', 12),
  ('bangkok-sathorn-church', 17),
  ('chiang-mai-christian-fellowship', 1),
  ('chiang-mai-christian-fellowship', 3),
  ('chiang-mai-christian-fellowship', 5),
  ('chiang-mai-christian-fellowship', 10),
  ('chiang-mai-christian-fellowship', 12),
  ('chiang-mai-christian-fellowship', 17)
)
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, resource_tags.tag_id
FROM resource_tags
JOIN sites ON sites.slug = resource_tags.slug
JOIN tags ON tags.id = resource_tags.tag_id;

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
  ('bangkok-grace-baptist-church', 'zh-Hant', '曼谷浸信會懷恩堂', '曼谷素坤逸一帶的浸信會教會，設有普通話與泰語聯合主日崇拜。', '浸信會懷恩堂位於曼谷素坤逸 19 巷，鄰近 BTS Asok 與 MRT Sukhumvit。官網刊登泰文和中文主日週報，可查閱普通話與泰語聯合崇拜的安排。聚會地點和聯絡方式見[官網聯絡頁](https://www.webofgrace.com/contact-us)。'),
  ('bangkok-grace-baptist-church', 'en', 'Grace Baptist Church, Bangkok', 'A Sukhumvit-area Baptist church with a joint Mandarin and Thai Sunday service.', 'Grace Baptist Church is on Sukhumvit Soi 19 near Asok BTS and Sukhumvit MRT. Its website publishes Sunday bulletins in Thai and Chinese with details of the joint Mandarin and Thai service. See the [contact page](https://www.webofgrace.com/contact-us) for directions and contact information.'),
  ('bangkok-sapan-luang-church', 'zh-Hant', '曼谷黃橋禮拜堂', '曼谷 Bang Rak 區的教會，設有普通話及潮州話崇拜。', '黃橋禮拜堂位於曼谷 Bang Rak 區拉瑪四世路 586 號，屬泰國基督教總會第七區。教會設有普通話及潮州話崇拜，可在[崇拜事工頁](https://sapanluang.org/splc/?page_id=550)查閱中文崇拜週報，並透過[聯絡頁](https://sapanluang.org/splc/?page_id=29)確認聚會安排。'),
  ('bangkok-sapan-luang-church', 'en', 'Sapan Luang Church, Bangkok', 'A church in Bangkok’s Bang Rak district with Mandarin and Teochew worship.', 'Sapan Luang Church is part of District 7 of the Church of Christ in Thailand. It meets at 586 Rama IV Road in Bang Rak and offers Mandarin and Teochew worship. See the [worship ministry page](https://sapanluang.org/splc/?page_id=550) for Chinese service bulletins and the [contact page](https://sapanluang.org/splc/?page_id=29) to confirm the schedule.'),
  ('bangkok-sathorn-church', 'zh-Hant', '曼谷沙吞禮拜堂', '曼谷沙吞路上的教會，設有粵語崇拜、粵語成人主日學及團契。', '沙吞禮拜堂屬泰國基督教總會第七區，位於 274 Sathorn Nuea Road。官網[聚會頁](https://www.sathornchurch.net/services)列有粵語崇拜、粵語成人主日學及團契。可在[教會歷史頁](https://www.sathornchurch.net/history)閱讀教會沿革與信仰告白。'),
  ('bangkok-sathorn-church', 'en', 'Sathorn Church, Bangkok', 'A Bangkok church with Cantonese worship, adult Sunday school, and fellowship.', 'Sathorn Church belongs to District 7 of the Church of Christ in Thailand and meets at 274 Sathorn Nuea Road. Its [services page](https://www.sathornchurch.net/services) lists Cantonese worship and adult Sunday school and fellowship. The [church history page](https://www.sathornchurch.net/history) includes its statement of faith.'),
  ('chiang-mai-christian-fellowship', 'zh-Hant', '清邁基督徒團契', '清邁的國際教會，主日崇拜提供普通話翻譯。', '清邁基督徒團契（CCF）是一間國際教會。中文事工頁列明主日上午 10 時崇拜提供中文翻譯，並介紹兒童主日學及青少年團契。聚會資訊及教會背景可在[教會簡介](https://chiangmaifellowship.org/about-us/)查閱。'),
  ('chiang-mai-christian-fellowship', 'en', 'Chiang Mai Christian Fellowship', 'An international church in Chiang Mai with Mandarin interpretation at Sunday worship.', 'Chiang Mai Christian Fellowship (CCF) lists Chinese interpretation at its 10 am Sunday service on its Chinese ministry page. The page also introduces children’s Sunday school and youth fellowship. See the [church overview](https://chiangmaifellowship.org/about-us/) for more about CCF.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO NOTHING;
