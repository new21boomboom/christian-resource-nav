INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'life-church-missions', '新加坡基督生命堂', 'The Life Church and Missions', 'https://www.lifechurchmissions.com/', 'https://www.lifechurchmissions.com/EnglishMsg.aspx',
  '观看主日崇拜直播，按圣经书卷查找讲道，或收听「每日以马内利」。', '新加坡基督生命堂成立于 2002 年，是一间以改革宗神学为基础的独立教会。想系统读经，可以从「旧约总览」或「新约总览」开始。网站也提供主日学、圣诗合唱和钢琴伴奏。计划到访可查看[聚会时间与地点](https://www.lifechurchmissions.com/MeetingsLocation.aspx)，也可先阅读教会的[信仰宣言](https://www.lifechurchmissions.com/StatementOfFaith.aspx)。',
  '/site-logos/life-church-missions-dd86d0a2efe9.webp', '/site-images/life-church-missions-410767a34d09.webp', '["/site-images/life-church-missions-410767a34d09.webp"]', '["/site-images/life-church-missions-1995c50734e7.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 10, 12, 16)
WHERE s.slug = 'life-church-missions' AND s.url = 'https://www.lifechurchmissions.com/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '新加坡基督生命堂', '觀看主日崇拜直播，按聖經書卷查找講道，或收聽「每日以馬內利」。', '新加坡基督生命堂成立於 2002 年，是一間以改革宗神學為基礎的獨立教會。想系統讀經，可以從「舊約總覽」或「新約總覽」開始。網站也提供主日學、聖詩合唱和鋼琴伴奏。計劃到訪可查看[聚會時間與地點](https://www.lifechurchmissions.com/MeetingsLocation.aspx)，也可先閱讀教會的[信仰宣言](https://www.lifechurchmissions.com/StatementOfFaith.aspx)。' FROM sites WHERE slug = 'life-church-missions' AND url = 'https://www.lifechurchmissions.com/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'The Life Church and Missions', 'Browse English sermons by date, title and Scripture passage.', 'Founded in Singapore in 2002, The Life Church and Missions is an independent church in the Reformed tradition. The link opens its English sermon archive. Select English at the top if the menus appear in Chinese. See [meetings and location](https://www.lifechurchmissions.com/MeetingsLocation.aspx) or read the [statement of faith](https://www.lifechurchmissions.com/StatementOfFaith.aspx).' FROM sites WHERE slug = 'life-church-missions' AND url = 'https://www.lifechurchmissions.com/';
