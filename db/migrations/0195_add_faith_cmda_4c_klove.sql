INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'faith-network', 'Faith.network 查经', 'Faith.network', 'https://faith.network/zh/', 'https://faith.network/',
  '选一节经文，按阅读时间和程度查看经文背景、解释与应用。', '先选书卷、章和节，再设定 2 至 8 分钟的阅读时间和研读程度。也可以从「今日提问」开始，或跟随读经计划。网站在[我们如何服事](https://faith.network/zh/guanyu/)中说明，查经初稿由 AI 辅助撰写，阅读时请对照圣经上下文。',
  '/site-logos/faith-network-0d60db17e853.webp', '/site-images/faith-network-7c7ab976ed29.webp', '["/site-images/faith-network-7c7ab976ed29.webp"]', '["/site-images/faith-network-en-32322b9f7d4b.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.id = 1 AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 9, 12, 13, 20)
WHERE s.slug = 'faith-network' AND s.url = 'https://faith.network/zh/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'en', 'Faith.network', 'Study a Bible verse at your own pace, from a two-minute introduction to a deeper reading.', 'Choose a verse, a reading time of two to eight minutes and a study level. Each study covers context, interpretation and application. Faith.network uses AI to draft its studies. Read the surrounding passage alongside the notes.'
FROM sites s WHERE s.slug = 'faith-network' AND s.url = 'https://faith.network/zh/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'zh-Hant', 'Faith.network 查經', '選一節經文，按閱讀時間和程度查看經文背景、解釋與應用。', '先選書卷、章和節，再設定 2 至 8 分鐘的閱讀時間和研讀程度。也可以從「今日提問」開始，或跟隨讀經計劃。網站在[我們如何服事](https://faith.network/zh/guanyu/)中說明，查經初稿由 AI 輔助撰寫，閱讀時請對照聖經上下文。'
FROM sites s WHERE s.slug = 'faith-network' AND s.url = 'https://faith.network/zh/';
INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'cmda-asia', '基督教音乐发展联盟', 'Christian Music Development Alliance', 'https://cmda.asia/', NULL,
  '查找粤语敬拜乐谱、伴奏和歌词视频，了解教会聚会用歌授权。', '香港基督教音乐发展联盟（CMDA）汇集本地音乐团队的作品。预备敬拜时，可在[乐谱](https://cmda.asia/scores)里按歌名查找主旋律谱、鼓谱等。部分资源需购买。教会如需投影歌词、演唱或播放歌曲，请先核对[年度聚会版权](https://cmda.asia/copyrights)涵盖的曲目和使用范围。',
  '/site-logos/cmda-asia-42a619b27a90.webp', '/site-images/cmda-asia-33862396e521.webp', '["/site-images/cmda-asia-33862396e521.webp"]', '["/site-images/cmda-asia-33862396e521.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.id = 7 AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 7, 12, 17, 21)
WHERE s.slug = 'cmda-asia' AND s.url = 'https://cmda.asia/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'en', 'Christian Music Development Alliance', 'Cantonese worship music, sheet music and licensing information for churches.', 'Hong Kong’s CMDA brings together local Christian musicians. Search the [scores](https://cmda.asia/scores) for lead sheets and instrument parts. Some resources require payment. Check the [annual license](https://cmda.asia/copyrights) for participating groups, songs and permitted uses. The site is in Traditional Chinese.'
FROM sites s WHERE s.slug = 'cmda-asia' AND s.url = 'https://cmda.asia/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'zh-Hant', '基督教音樂發展聯盟', '查找粵語敬拜樂譜、伴奏和歌詞影片，了解教會聚會用歌授權。', '香港基督教音樂發展聯盟（CMDA）匯集本地音樂團隊的作品。預備敬拜時，可在[樂譜](https://cmda.asia/scores)裡按歌名查找主旋律譜、鼓譜等。部分資源需購買。教會如需投影歌詞、獻唱或播放歌曲，請先核對[年度聚會版權](https://cmda.asia/copyrights)涵蓋的曲目和使用範圍。'
FROM sites s WHERE s.slug = 'cmda-asia' AND s.url = 'https://cmda.asia/';
INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT '4c-ministries', '基督教创作传播中心', 'Christian Creative Communication Center', 'https://4c-ministries.org/', 'https://4c-ministries.org/en',
  '了解四海读经会的课程和各地班级，阅读创传中心季刊。', '基督教创作传播中心（4C）通过读经课程、音乐和出版事工传扬福音。想和小组一起研读圣经，可从[四海读经会](https://4c-ministries.org/4cbrc)了解上课方式和各地班级。历期[季刊](https://4c-ministries.org/newsletter)可在线阅读，原创诗歌可到[四海颂扬](https://4cpraise.org/)收听。',
  '/site-logos/4c-ministries-af9bae58ca59.webp', '/site-images/4c-ministries-68a008f40f9a.webp', '["/site-images/4c-ministries-68a008f40f9a.webp"]', '["/site-images/4c-ministries-en-9bf796288388.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.id = 3 AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 12, 17)
WHERE s.slug = '4c-ministries' AND s.url = 'https://4c-ministries.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.id IN (2)
WHERE s.slug = '4c-ministries' AND s.url = 'https://4c-ministries.org/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'en', 'Christian Creative Communication Center', 'Find 4C Bible reading classes, ministry newsletters and Chinese worship music.', 'The Christian Creative Communication Center offers Bible study and music ministries. Visit the [4C Bible Reading Class](https://4c-ministries.org/en/4cbrc) to learn how groups study together, read the [newsletter](https://4c-ministries.org/en/newsletter) or listen to Chinese songs on [4C Praise](https://4cpraise.org/).'
FROM sites s WHERE s.slug = '4c-ministries' AND s.url = 'https://4c-ministries.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'zh-Hant', '基督教創作傳播中心', '了解四海讀經會的課程和各地班級，閱讀創傳中心季刊。', '基督教創作傳播中心（4C）透過讀經課程、音樂和出版事工傳揚福音。想和小組一起研讀聖經，可從[四海讀經會](https://4c-ministries.org/4cbrc)了解上課方式和各地班級。歷期[季刊](https://4c-ministries.org/newsletter)可線上閱讀，原創詩歌可到[四海頌揚](https://4cpraise.org/)收聽。'
FROM sites s WHERE s.slug = '4c-ministries' AND s.url = 'https://4c-ministries.org/';
INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT 'k-love', 'K-LOVE 基督教音乐电台', 'K-LOVE', 'https://www.klove.com/', 'https://www.klove.com/',
  '收听英语基督教音乐，查找歌手和歌曲，阅读每日经文。', 'K-LOVE 是美国的基督教音乐电台。想听英语诗歌，可以收听电台直播，或按歌手查找歌曲。部分网络打开官网时可能只显示应用下载提示，可用下方的 iOS 或 Android 入口安装官方应用。',
  '/site-logos/k-love-3d80ee8aef5f.webp', '/site-images/k-love-1fe789b88af7.webp', '["/site-images/k-love-1fe789b88af7.webp"]', '["/site-images/k-love-1fe789b88af7.webp"]', 'https://play.google.com/store/apps/details?id=com.emf.klove', 'https://apps.apple.com/us/app/k-love/id589478573',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.id = 6 AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (3, 8, 12, 14, 17)
WHERE s.slug = 'k-love' AND s.url = 'https://www.klove.com/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites s JOIN categories c ON c.id IN (7, 5)
WHERE s.slug = 'k-love' AND s.url = 'https://www.klove.com/' AND c.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'en', 'K-LOVE', 'Stream contemporary Christian radio, explore artists and read the verse of the day.', 'Listen to K-LOVE live or look up songs by artist. The official iOS and Android apps also include artist biographies and a daily Bible verse. If the website only shows a download prompt, use the app links below.'
FROM sites s WHERE s.slug = 'k-love' AND s.url = 'https://www.klove.com/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'zh-Hant', 'K-LOVE 基督教音樂電台', '收聽英語基督教音樂，查找歌手和歌曲，閱讀每日經文。', 'K-LOVE 是美國的基督教音樂電台。想聽英語詩歌，可以收聽電台直播，或按歌手查找歌曲。部分網路開啟官網時可能只顯示應用程式下載提示，可用下方的 iOS 或 Android 入口安裝官方應用程式。'
FROM sites s WHERE s.slug = 'k-love' AND s.url = 'https://www.klove.com/';
INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, position)
SELECT '4c-praise', '四海颂扬', '4C Praise', 'https://4cpraise.org/', NULL,
  '按专辑收听原创诗歌、粤语敬拜和经文默想音乐。', '四海颂扬是[基督教创作传播中心](https://4c-ministries.org/praise)的音乐事工。可从《常颂主恩》听粤语诗歌，或在「全部诗歌」里找歌。官网注明音乐创作使用 AI 辅助；分享本站中文歌曲须限于非商业用途，并注明作者和出处。',
  '/site-logos/4c-praise-2043c77816d0.webp', '/site-images/4c-praise-5f3ac0d27edc.webp', '["/site-images/4c-praise-5f3ac0d27edc.webp"]', '["/site-images/4c-praise-5f3ac0d27edc.webp"]', NULL, NULL,
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.id = 7 AND c.enabled = 1
ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 12, 17, 20)
WHERE s.slug = '4c-praise' AND s.url = 'https://4cpraise.org/' AND t.enabled = 1;
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'en', '4C Praise', 'Chinese worship albums, Cantonese songs and Scripture meditations.', 'Browse albums from the [Christian Creative Communication Center](https://4c-ministries.org/en/praise), including Cantonese worship songs and the English album The Shepherd Leads Me. The site discloses AI-assisted music creation. Its sharing permission covers Chinese songs for noncommercial use with credit to the author and source.'
FROM sites s WHERE s.slug = '4c-praise' AND s.url = 'https://4cpraise.org/';
INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, 'zh-Hant', '四海頌揚', '按專輯收聽原創詩歌、粵語敬拜和經文默想音樂。', '四海頌揚是[基督教創作傳播中心](https://4c-ministries.org/praise)的音樂事工。可從《常頌主恩》聽粵語詩歌，或在「全部詩歌」裡找歌。官網註明音樂創作使用 AI 輔助；分享本站中文歌曲須限於非商業用途，並註明作者和出處。'
FROM sites s WHERE s.slug = '4c-praise' AND s.url = 'https://4cpraise.org/';
