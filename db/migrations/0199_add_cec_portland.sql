INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, app_store_url, google_play_url, category_id, position)
SELECT 'portland-chinese-evangelical-church', '波特兰华人福音教会', 'Chinese Evangelical Church of Portland', 'https://www.cechurch.org/', 'https://www.cechurch.org/english-worship',
  '查看中英文主日敬拜安排，按书卷或讲员查找中文讲道。',
  '波特兰华人福音教会位于美国俄勒冈州希尔斯伯勒。在[中文敬拜](https://www.cechurch.org/worship)页面，可以按系列、主题、讲员或经文查找讲道，包括《哈该书》《以弗所书》和《路得记》等系列。初次参加聚会，可先了解[中文主日学](https://www.cechurch.org/sunday-school)和[生命小组](https://www.cechurch.org/chinese-life-group)。',
  '/site-logos/portland-chinese-evangelical-church-748c93f418e4.webp', '/site-images/portland-chinese-evangelical-church-2d2358ac24f0.webp',
  '["/site-images/portland-chinese-evangelical-church-2d2358ac24f0.webp"]', '["/site-images/portland-chinese-evangelical-church-en-982682969ba8.webp"]',
  'https://apps.apple.com/us/app/cec-church/id6738859325', 'https://play.google.com/store/apps/details?id=com.subsplashconsulting.s_Q6QHPG',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
  AND NOT EXISTS (SELECT 1 FROM sites WHERE url LIKE '%cechurch.org%')
ON CONFLICT(slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 8, 12, 16, 20)
WHERE s.slug = 'portland-chinese-evangelical-church' AND s.url = 'https://www.cechurch.org/' AND t.enabled = 1;

INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '波特蘭華人福音教會', '查看中英文主日敬拜安排，按書卷或講員查找中文講道。',
  '波特蘭華人福音教會位於美國奧勒岡州希爾斯伯勒。在[中文敬拜](https://www.cechurch.org/worship)頁面，可以按系列、主題、講員或經文查找講道，包括《哈該書》《以弗所書》和《路得記》等系列。初次參加聚會，可先了解[中文主日學](https://www.cechurch.org/sunday-school)和[生命小組](https://www.cechurch.org/chinese-life-group)。'
FROM sites WHERE slug = 'portland-chinese-evangelical-church' AND url = 'https://www.cechurch.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Chinese Evangelical Church of Portland', 'Find the English worship livestream and browse Chinese sermons by Scripture, speaker or topic.',
  'Chinese Evangelical Church of Portland meets in Hillsboro, Oregon. The English worship page lists service times and links to the livestream. The [Chinese sermon library](https://www.cechurch.org/worship) includes series on Haggai, Ephesians and Ruth. Families can also explore [CEC Kids](https://www.cechurch.org/cec-kids) and [CEC Youth](https://www.cechurch.org/cec-youth).'
FROM sites WHERE slug = 'portland-chinese-evangelical-church' AND url = 'https://www.cechurch.org/';
