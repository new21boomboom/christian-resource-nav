INSERT INTO sites (slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, created_at, updated_at, position)
SELECT 'bibleeveryone', '圣经共享', 'Bible for Everyone', 'https://bibleeveryone.com/index.php', '用时间轴、地图和图表查看圣经人物与事件的背景。', '圣经共享以时间轴和地图整理圣经人物与历史背景。可用[列王先知时间轴](https://bibleeveryone.com/kings.php)对照列王与先知的年代，也可从[圣经书卷时间轴](https://bibleeveryone.com/bible-timeline.php)查看主要事件和注释。站内年代估算供参考。', '/site-logos/bibleeveryone-8744ddcaf1f4.webp', '/site-images/bibleeveryone-08e73b8beddd.webp', '["/site-images/bibleeveryone-08e73b8beddd.webp"]', 1, '2026-12-22 08:27:23', '2026-12-22 08:27:23',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'bibleeveryone' AND t.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('bibleeveryone', 'zh-Hant', '聖經共享', '用時間軸、地圖和圖表查看聖經人物與事件的背景。', '聖經共享以時間軸和地圖整理聖經人物與歷史背景。可用[列王先知時間軸](https://bibleeveryone.com/kings.php)對照列王與先知的年代，也可從[聖經書卷時間軸](https://bibleeveryone.com/bible-timeline.php)查看主要事件和註釋。站內年代估算僅供參考。'),
  ('bibleeveryone', 'en', 'Bible for Everyone', 'Chinese timelines, maps, and charts for exploring the biblical world.', 'Bible for Everyone puts biblical people and events in historical context. Compare figures on the [kings and prophets timeline](https://bibleeveryone.com/kings.php), or explore key events and notes on the [Bible books timeline](https://bibleeveryone.com/bible-timeline.php). Dates given are estimates for reference.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, created_at, updated_at, position)
SELECT 'ezra-scripture-tools', 'Ezra 经文查询工具', 'Ezra', 'https://kenhung.github.io/Ezra/', '按词义查找相关经文，也能为网页上的经文引用显示预览。', 'Ezra 提供[关联经文搜索](https://ezra-bible-search.df.r.appspot.com/)和[网页经文标示](https://kenhung.github.io/Ezra/linkifier/)两项功能。前者按词义查找相关经文；后者识别网页上的中英文经文引用，鼠标悬停时显示经文正文。标示功能提供浏览器扩展和可嵌入网页的组件。', '/site-logos/ezra-scripture-tools-d8824cd1819a.webp', '/site-images/ezra-scripture-tools-e45b2003c2c9.webp', '["/site-images/ezra-scripture-tools-e45b2003c2c9.webp"]', 1, '2026-12-22 08:27:23', '2026-12-22 08:27:23',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'ezra-scripture-tools' AND t.id IN (1, 13, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('ezra-scripture-tools', 'zh-Hant', 'Ezra 經文查詢工具', '按詞義查找相關經文，也能為網頁上的經文引用顯示預覽。', 'Ezra 提供[關聯經文搜尋](https://ezra-bible-search.df.r.appspot.com/)和[網頁經文標示](https://kenhung.github.io/Ezra/linkifier/)兩項功能。前者按詞義查找相關經文；後者辨識網頁上的中英文經文引用，滑鼠移入時顯示經文正文。標示功能提供瀏覽器擴充功能和可嵌入網頁的小工具。'),
  ('ezra-scripture-tools', 'en', 'Ezra Scripture Tools', 'Find related Bible verses by meaning and preview references on web pages.', 'Ezra offers [semantic verse search](https://ezra-bible-search.df.r.appspot.com/) and a [Scripture reference tool](https://kenhung.github.io/Ezra/linkifier/). The latter turns Chinese and English references into hover previews and is available as a browser extension or an embeddable widget.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, created_at, updated_at, position)
SELECT 'zhagen-voice', '扎根建基有声书', NULL, 'https://zhagenvoice.com/', '按主题浏览中文基督教有声书和音频节目。', '扎根建基收录中文有声书，按神学、信仰生活、辅导等主题整理，也提供有声电台和每日经文等音频节目。适合想用听书方式阅读基督教书籍的读者。', '/site-logos/zhagen-voice-0dbca1dcfba2.webp', '/site-images/zhagen-voice-5b84943c5683.webp', '["/site-images/zhagen-voice-5b84943c5683.webp"]', 2, '2026-12-22 08:27:23', '2026-12-22 08:27:23',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'zhagen-voice' AND t.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('zhagen-voice', 'zh-Hant', '扎根建基有聲書', '按主題瀏覽中文基督教有聲書和音訊節目。', '扎根建基收錄中文有聲書，按神學、信仰生活、輔導等主題整理，也提供有聲電台和每日經文等音訊節目。適合想用聽書方式閱讀基督教書籍的讀者。'),
  ('zhagen-voice', 'en', 'Zhagen Christian Audiobooks', 'Chinese Christian audiobooks and audio programmes by topic.', 'Zhagen Voice offers Chinese audiobooks on theology, Christian living, and counselling, alongside audio programmes and daily Scripture readings.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (slug, name_zh, name_original, url, short_description, description, logo_path, image_path, image_paths, category_id, created_at, updated_at, position)
SELECT 'alpha-in-chinese', '华人启发课程', 'Chinese Alpha Film Series', 'https://asiapacific.alpha.org/preview/cafs-sc/', '面向华人慕道者的基督教入门视频与小组讨论课程。', '华人启发用贴近华人生活的访谈和故事，引导小组一起讨论生命意义、耶稣和基督教信仰。此入口直达 Alpha 亚太区的简体中文课程页，可查看课程介绍和预告。', '/site-logos/alpha-in-chinese-f3b0af6193a4.webp', '/site-images/alpha-in-chinese-612fbefb3fbe.webp', '["/site-images/alpha-in-chinese-612fbefb3fbe.webp"]', 2, '2026-12-22 08:27:23', '2026-12-22 08:27:23',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 2), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 2 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'alpha-in-chinese' AND t.id IN (1, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('alpha-in-chinese', 'zh-Hant', '華人啟發課程', '面向華人慕道者的基督教入門影片與小組討論課程。', '華人啟發用貼近華人生活的訪談和故事，引導小組一起討論生命意義、耶穌和基督教信仰。此入口直達 Alpha 亞太區的簡體中文課程頁，可查看課程介紹與預告。'),
  ('alpha-in-chinese', 'en', 'Alpha in Chinese', 'Video-based introductions to Christianity and small-group discussion for Chinese speakers.', 'The Chinese Alpha Film Series uses interviews and stories from Chinese-speaking communities to help small groups explore the meaning of life, Jesus, and the Christian faith. This link opens Alpha Asia Pacific’s course overview and trailer in Simplified Chinese.')
ON CONFLICT (slug, locale) DO NOTHING;
