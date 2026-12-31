UPDATE sites SET url = 'https://www.hkbibleconference.org/', published = 1, updated_at = CURRENT_TIMESTAMP,
  short_description = '按年份查找研经会、讲道会和奋兴会讲章，跟着「每月研习」读经。', description = '港九培灵研经会是香港每年举办的跨宗派华人基督教聚会。想重温某位讲员的信息，可以在[历届聚会](https://www.hkbibleconference.org/content/past-conferences)按年份查找。例如，[第97届](https://www.hkbibleconference.org/sermon/view?serial_no=97)收录了曾金发牧师讲解登山宝训的系列信息。个人读经或小组讨论也可以用「每月研习」，当月影片只开放到月底。',
  logo_path = '/site-logos/hong-kong-bible-conference-e8edfc0c0433.webp', image_path = '/site-images/hong-kong-bible-conference-8307969fd549.webp',
  image_paths = '["/site-images/hong-kong-bible-conference-8307969fd549.webp"]', image_paths_en = '["/site-images/hong-kong-bible-conference-en-81db48311756.webp"]',
  health_status = 'UNKNOWN', health_checked_at = NULL, health_last_success_at = NULL,
  health_consecutive_failures = 0, health_last_auto_round = 0, health_auto_http_status = NULL
WHERE slug = 'hong-kong-bible-conference' AND url = 'https://www.youtube.com/@hkbc/videos'
  AND deleted_at IS NULL AND category_id IN (SELECT id FROM categories WHERE enabled = 1 AND name = '在线学习');
UPDATE site_translations SET short_description = 'Browse past Bible expositions, sermons and revival meetings by year.', description = 'The Hong Kong Bible Conference is an annual interdenominational gathering for Chinese-speaking Christians. Select ENG for English navigation, then open [Past Conferences](https://www.hkbibleconference.org/content/past-conferences) to find speakers and Bible passages by year. The talks are primarily in Chinese. Monthly Study videos are available until the end of each month.'
WHERE slug = 'hong-kong-bible-conference' AND locale = 'en'
  AND EXISTS (SELECT 1 FROM sites WHERE slug = 'hong-kong-bible-conference' AND url = 'https://www.hkbibleconference.org/' AND published = 1)
  AND description LIKE '%YouTube%';
UPDATE site_translations SET short_description = '按年份查找研經會、講道會和奮興會講章，跟著「每月研習」讀經。', description = '港九培靈研經會是香港每年舉辦的跨宗派華人基督教聚會。想重溫某位講員的信息，可以在[歷屆聚會](https://www.hkbibleconference.org/content/past-conferences)按年份查找。例如，[第97屆](https://www.hkbibleconference.org/sermon/view?serial_no=97)收錄了曾金發牧師講解登山寶訓的系列信息。個人讀經或小組討論也可以用「每月研習」，當月影片只開放到月底。'
WHERE slug = 'hong-kong-bible-conference' AND locale = 'zh-Hant'
  AND EXISTS (SELECT 1 FROM sites WHERE slug = 'hong-kong-bible-conference' AND url = 'https://www.hkbibleconference.org/' AND published = 1)
  AND description LIKE '%YouTube%';
