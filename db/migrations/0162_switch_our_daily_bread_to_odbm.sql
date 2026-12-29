UPDATE sites SET
  name_zh = '灵命日粮事工', name_original = 'Our Daily Bread Ministries',
  url = 'https://www.odbm.org/sc/', url_en = 'https://www.odbm.org/en-gb/',
  short_description = '每天读一段经文和一篇灵修短文，也可收听华语广播。',
  description = '从首页的「今日灵修文章」进入，点经文出处就能阅读当天的经文，再读短文，跟着文末的问题默想和祷告。想按主题读下去，可以在「属灵资源」里找阅读计划。也可以用[灵命日粮手机应用](https://www.odbm.org/sc/about-us/mobile-resources)离线阅读。',
  image_path = '/site-images/our-daily-bread-ef575c2a15f3.webp',
  image_paths = '["/site-images/our-daily-bread-ef575c2a15f3.webp"]',
  image_paths_en = '["/site-images/our-daily-bread-d49c7954d77a.webp"]',
  health_status = 'UNKNOWN', health_checked_at = NULL, health_last_success_at = NULL,
  health_consecutive_failures = 0, health_auto_http_status = NULL, health_last_auto_round = 0,
  availability_status = 'UNTESTED', availability_checked_at = NULL,
  mainland_access_status = 'UNTESTED', mainland_auto_status = NULL, mainland_auto_checked_at = NULL,
  mainland_probe_summary = NULL, mainland_probe_checked_at = NULL, mainland_probe_failures = 0,
  mainland_last_auto_round = 0, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'our-daily-bread-sg' AND url = 'https://odb.sg/';

UPDATE site_translations SET display_name = '靈命日糧事工',
  short_description = '每天讀一段經文和一篇靈修短文，也可收聽華語廣播。',
  description = '從首頁的「今日靈修文章」進入，點經文出處就能閱讀當天的經文，再讀短文，跟著文末的問題默想和禱告。想按主題讀下去，可以在「屬靈資源」裡找閱讀計畫。也可以用[靈命日糧手機應用程式](https://www.odbm.org/sc/about-us/mobile-resources)離線閱讀。'
WHERE slug = 'our-daily-bread-sg' AND locale = 'zh-Hant';

UPDATE site_translations SET display_name = 'Our Daily Bread Ministries',
  short_description = 'Read a daily Bible passage with a short reflection and prayer.',
  description = 'Open the daily devotional to read the Scripture passage and a short reflection. Use the closing questions for personal prayer or a small group discussion. The site also offers Bible reading plans and topical studies.'
WHERE slug = 'our-daily-bread-sg' AND locale = 'en';

DELETE FROM site_tags WHERE site_id = (SELECT id FROM sites WHERE slug = 'our-daily-bread-sg') AND tag_id = 10;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'our-daily-bread-sg' AND t.id IN (1, 5, 11);
