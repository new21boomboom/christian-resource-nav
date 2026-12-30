INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, featured, category_id, position)
SELECT 'cef-taiwan', '台湾万国儿童布道团', 'Child Evangelism Fellowship of Taiwan', 'https://ceftw.org.tw/', 'https://ceftw.org.tw/en/',
  '查找儿童主日学师资课程、儿童营会和节期教学材料。', '台湾万国儿童布道团成立于 1957 年。准备带领儿童聚会，可以从[儿童事工](https://ceftw.org.tw/ministries/)了解儿童营会和节期活动。第一次教主日学，可到[师资培训](https://ceftw.org.tw/training/)了解「有效教学法」课程，并在「最新消息」查看各地开课和报名时间。',
  '/site-logos/cef-taiwan-a8c0fb2d1e75.webp', '/site-images/cef-taiwan-e60678491f0a.webp', '["/site-images/cef-taiwan-e60678491f0a.webp"]', '["/site-images/cef-taiwan-en-6fa3cebab223.webp"]', NULL, NULL, 0,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 7, 12, 17, 24)
WHERE s.slug = 'cef-taiwan' AND s.url = 'https://ceftw.org.tw/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.name = '在线学习'
WHERE s.slug = 'cef-taiwan' AND s.url = 'https://ceftw.org.tw/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '台灣萬國兒童佈道團', '查找兒童主日學師資課程、兒童營會和節期教學材料。', '台灣萬國兒童佈道團成立於 1957 年。準備帶領兒童聚會，可以從[兒童事工](https://ceftw.org.tw/ministries/)了解兒童營會和節期活動。第一次教主日學，可到[師資培訓](https://ceftw.org.tw/training/)了解「有效教學法」課程，並在「最新消息」查看各地開課和報名時間。'
FROM sites WHERE slug = 'cef-taiwan' AND url = 'https://ceftw.org.tw/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Child Evangelism Fellowship of Taiwan', 'Teacher training, children’s Bible clubs and seasonal outreach events in Taiwan.', 'Founded in 1957, CEF Taiwan helps churches teach the Bible to children. Explore [children’s ministries](https://ceftw.org.tw/en/ministries/) or visit [teacher training](https://ceftw.org.tw/en/training/) to learn about Teaching Children Effectively. Local course announcements and registration details are mostly in Traditional Chinese.'
FROM sites WHERE slug = 'cef-taiwan' AND url = 'https://ceftw.org.tw/';
