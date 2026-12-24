-- Add five resources selected from the H.Land recommendations.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 272, 'global-missiology-chinese', '环球华人宣教学期刊', 'Global Missiology (Chinese)', 'https://ojs.globalmissiology.org/index.php/chinese_s', 'https://ojs.globalmissiology.org/index.php/english', '免费阅读华人宣教学期刊、跨文化宣教文章与历期档案。', '开放阅读的宣教学期刊，刊载跨文化宣教、教会事工和宣教实践方面的文章。可浏览[繁体中文期刊](https://ojs.globalmissiology.org/index.php/chinese_t)，也可前往同一平台的[英文期刊 Global Missiology](https://ojs.globalmissiology.org/index.php/english)。', '/site-logos/global-missiology-chinese-e3435fa430ac.webp', '/site-images/global-missiology-chinese-18e364417827.webp', '["/site-images/global-missiology-chinese-18e364417827.webp"]', '["/site-images/global-missiology-chinese-en-14494e9a735f.webp"]', 2, '2026-12-23 15:34:03', '2026-12-23 15:34:03',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'global-missiology-chinese' AND t.id IN (1, 3, 11, 12, 16, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('global-missiology-chinese', 'zh-Hant', '環球華人宣教學期刊', '免費閱讀華人宣教學期刊、跨文化宣教文章與歷期檔案。', '開放閱讀的宣教學期刊，刊載跨文化宣教、教會事工和宣教實踐方面的文章。可瀏覽[繁體中文期刊](https://ojs.globalmissiology.org/index.php/chinese_t)，也可前往同一平台的[英文期刊 Global Missiology](https://ojs.globalmissiology.org/index.php/english)。'),
  ('global-missiology-chinese', 'en', 'Global Missiology (Chinese)', 'Open-access Chinese missiology journals with issue archives and articles on cross-cultural mission.', 'The Chinese journal publishes articles on cross-cultural mission, church ministry, and mission practice. Read the [Traditional Chinese journal](https://ojs.globalmissiology.org/index.php/chinese_t) or visit [Global Missiology English](https://ojs.globalmissiology.org/index.php/english), a separate journal on the same platform.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 273, 'emmaus-biblical-theology', '以马忤斯之路 · 圣经神学译介', 'Emmaus Road · Biblical Theology in Chinese', 'https://yimawusi.net/', NULL, '以圣经神学、释经讲章和研经日课为主的繁体中文网站。', '由「诚之」维护的个人译介网站，收录繁体中文的圣经神学、圣约神学、释经讲章与研经日课。可依主题分类浏览，或使用繁体字搜索。', '/site-logos/emmaus-biblical-theology-63040f9f2f7e.webp', '/site-images/emmaus-biblical-theology-0da04bee089f.webp', '["/site-images/emmaus-biblical-theology-0da04bee089f.webp"]', '[]', 1, '2026-12-23 15:34:03', '2026-12-23 15:34:03',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'emmaus-biblical-theology' AND t.id IN (1, 12, 18, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('emmaus-biblical-theology', 'zh-Hant', '以馬忤斯之路 · 聖經神學譯介', '以聖經神學、釋經講章和研經日課為主的繁體中文網站。', '由「誠之」維護的個人譯介網站，收錄繁體中文的聖經神學、聖約神學、釋經講章與研經日課。可依主題分類瀏覽，或使用繁體字搜尋。'),
  ('emmaus-biblical-theology', 'en', 'Emmaus Road · Biblical Theology in Chinese', 'A Traditional Chinese site for biblical theology, expository sermons, and Bible study readings.', 'This personal site publishes Traditional Chinese translations and resources on biblical theology, covenant theology, expository preaching, and Bible study. Browse by topic or search using Traditional Chinese characters.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 274, 'coquitlam-mandarin-church', '加拿大宣道会高贵林国语教会', 'Coquitlam Mandarin Church', 'https://cmacmc.org/', NULL, '加拿大大温哥华地区的国语教会，提供聚会资讯与主日讲道。', '加拿大宣道会高贵林国语教会服务高贵林、高贵林港和满地宝一带的华语群体。官网可查看聚会时间、教会活动及[主日讲道](https://cmacmc.org/sunday-sermons/)。', '/site-logos/coquitlam-mandarin-church-237d5c7299a2.webp', '/site-images/coquitlam-mandarin-church-05cdac3d1906.webp', '["/site-images/coquitlam-mandarin-church-05cdac3d1906.webp"]', '["/site-images/coquitlam-mandarin-church-en-b44034d22648.webp"]', 3, '2026-12-23 15:34:03', '2026-12-23 15:34:03',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'coquitlam-mandarin-church' AND t.id IN (1, 8, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('coquitlam-mandarin-church', 'zh-Hant', '加拿大宣道會高貴林國語教會', '加拿大大溫哥華地區的國語教會，提供聚會資訊與主日講道。', '加拿大宣道會高貴林國語教會服務高貴林、高貴林港和滿地寶一帶的華語群體。官網可查看聚會時間、教會活動及[主日講道](https://cmacmc.org/sunday-sermons/)。'),
  ('coquitlam-mandarin-church', 'en', 'Coquitlam Mandarin Church', 'A Mandarin-speaking Alliance church in Greater Vancouver with service information and Sunday sermons.', 'Coquitlam Mandarin Church serves the Chinese-speaking community across Coquitlam, Port Coquitlam, and Port Moody. Its official site provides service times, church activities, and [Sunday sermons in Chinese](https://cmacmc.org/sunday-sermons/).')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 275, 'international-standard-bible-encyclopedia', '国际标准圣经百科全书 ISBE', 'International Standard Bible Encyclopedia (ISBE)', 'https://www.internationalstandardbible.com/', NULL, '可按字母索引或搜索查阅的免费英文圣经百科。', '该网站提供经典英文《国际标准圣经百科全书》的在线文本，可检索圣经中的人物、地名、词汇及历史文化背景。适合读经时作参考；此站没有中文版。', NULL, '/site-images/international-standard-bible-encyclopedia-e5ef195b6b5f.webp', '["/site-images/international-standard-bible-encyclopedia-e5ef195b6b5f.webp"]', '[]', 1, '2026-12-23 15:34:03', '2026-12-23 15:34:03',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'international-standard-bible-encyclopedia' AND t.id IN (3, 12, 13, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('international-standard-bible-encyclopedia', 'zh-Hant', '國際標準聖經百科全書 ISBE', '可按字母索引或搜尋查閱的免費英文聖經百科。', '該網站提供經典英文《國際標準聖經百科全書》的線上文本，可搜尋聖經中的人物、地名、詞彙及歷史文化背景。適合讀經時作參考；此站沒有中文版。'),
  ('international-standard-bible-encyclopedia', 'en', 'International Standard Bible Encyclopedia (ISBE)', 'A free online Bible reference with keyword search and an alphabetical index.', 'Read the classic International Standard Bible Encyclopedia online. Use the search box or alphabetical index to look up biblical people, places, and terms, or explore their historical and cultural background.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 276, 'gospel-news-digest', '福音文摘', 'Gospel News Digest', 'https://new.gospel-news.org/', NULL, '供在线阅读和收听的繁体中文福音、灵修与讲道资料。', '繁体中文基督教资源网站，设有福音介绍、文章汇集、属灵书籍、珍藏录音与经卷图文等栏目。站方介绍称，事工由一群基督徒按陈翼平医生遗志发起。', NULL, '/site-images/gospel-news-digest-16fdb813dc6c.webp', '["/site-images/gospel-news-digest-16fdb813dc6c.webp"]', '[]', 6, '2026-12-23 15:34:03', '2026-12-23 15:34:03',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'gospel-news-digest' AND t.id IN (1, 12, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('gospel-news-digest', 'zh-Hant', '福音文摘', '供線上閱讀和收聽的繁體中文福音、靈修與講道資料。', '繁體中文基督教資源網站，設有福音介紹、文章匯集、屬靈書籍、珍藏錄音與經卷圖文等欄目。站方介紹稱，事工由一群基督徒按陳翼平醫生遺志發起。'),
  ('gospel-news-digest', 'en', 'Gospel News Digest', 'A Traditional Chinese website with gospel articles, devotional readings, and audio recordings.', 'Browse Traditional Chinese articles, Christian books, audio archives, and illustrated Bible materials. The site says the ministry was started by a group of Christians in keeping with the wishes of Dr. Chen Yiping.')
ON CONFLICT (slug, locale) DO NOTHING;
