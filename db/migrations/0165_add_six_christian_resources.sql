INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 306, 'chinese-standard-bible','圣经中文标准译本',NULL,'https://chinesestandardbible.com/',NULL,'在线阅读中文标准译本，支持简繁切换、经文对照和听读。','从首页的「开始阅读」进入，选择书卷和章节。想比较同一节经文的不同译法，可以在版本菜单中选择对照阅读。听读时可按需要调整播放速度。','/site-logos/chinese-standard-bible-b2adef8edf12.webp','/site-images/chinese-standard-bible-c6d283aa8eb5.webp','["/site-images/chinese-standard-bible-c6d283aa8eb5.webp"]','["/site-images/chinese-standard-bible-c6d283aa8eb5.webp"]', 1, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 307, 'hkacm','香港基督徒音乐事工协会 ACM','ACM Hong Kong','https://www.hkacm.org/',NULL,'查找 ACM 敬拜诗歌，了解诗班培训和诗歌使用授权。','为崇拜或小组聚会选歌时，可以从[诗歌搜寻](https://www.hkacm.org/music/)开始。协会也有儿童诗班、少年乐队及青年敬拜队。若要制作歌本、录制影音或在聚会中使用诗歌，请先查看官网的版权申请须知。','/site-logos/hkacm-e4c6613fa3e6.webp','/site-images/hkacm-16f65860874c.webp','["/site-images/hkacm-16f65860874c.webp"]','["/site-images/hkacm-16f65860874c.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 308, 'the-navigators','基督教导航会','The Navigators','https://www.navigators.org.tw/','https://www.navigators.org/','提供门徒训练、小组查经、背经和祷告材料。','导航会鼓励信徒在日常生活中一起读经、祷告，陪伴彼此成长。中文入口为台湾导航会，可在[资源中心](https://www.navigators.org.tw/article/all/1)阅读文章和刊物。带领英语小组的同工也可使用[英文查经资料](https://www.navigators.org/topic/bible-study/?post_type=resource)。','/site-logos/the-navigators-1db51602b6bd.webp','/site-images/the-navigators-530caa646730.webp','["/site-images/the-navigators-530caa646730.webp"]','["/site-images/the-navigators-en-9a29fa8a05fb.webp"]', 3, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 309, 'gnci','真証传播',NULL,'https://www.gnci.org.hk/',NULL,'阅读香港信徒的生命见证，收看信仰节目和多媒体灵修短片。','真証传播以文字、影音和舞台剧分享福音。[见证专栏](https://www.gnci.org.hk/testimony)记录不同背景的人如何认识耶稣，以及信仰如何影响他们的生活。想找每日灵修材料，可以看看[灵之水滴](https://www.gnci.org.hk/waterdrop)。','/site-logos/gnci-6d870704c8f3.webp','/site-images/gnci-d1c7d888733e.webp','["/site-images/gnci-d1c7d888733e.webp"]','["/site-images/gnci-d1c7d888733e.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 310, 'christian-weekly','基督教周报',NULL,'https://www.christianweekly.net/',NULL,'香港华人基督教联会出版的周报，可检索历期报道及信仰专栏。','《基督教周报》报道香港教会和机构的近况，也刊登牧者、神学院教师及信徒撰写的文章。查找过去的报道时，可从「各期网页连结」按期浏览，或使用「文章搜寻」查找相关主题。','/site-logos/christian-weekly-a07704c90733.webp','/site-images/christian-weekly-606421a4744a.webp','["/site-images/christian-weekly-606421a4744a.webp"]','["/site-images/christian-weekly-606421a4744a.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 311, 'christian-tribune','基督教论坛报',NULL,'https://ct.org.tw/',NULL,'关注台湾及海外华人教会，阅读人物专访、新闻专题和信仰见证。','《基督教论坛报》由台湾基督教论坛基金会运营。读者可以按台湾教会、华人教会和普世教会浏览新闻，也可以从「人物见证」读到信徒在家庭、职场和宣教中的经历。部分内容需订阅。','/site-logos/christian-tribune-4690a2f35d12.webp','/site-images/christian-tribune-33ef4f5016a5.webp','["/site-images/christian-tribune-33ef4f5016a5.webp"]','["/site-images/christian-tribune-33ef4f5016a5.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'chinese-standard-bible' AND t.id IN (1, 12, 13)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'hkacm' AND t.id IN (1, 7, 12, 17, 21)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'the-navigators' AND t.id IN (1, 3, 11, 12, 17, 24)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'gnci' AND t.id IN (1, 7, 12, 17, 21)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'christian-weekly' AND t.id IN (1, 7, 12, 21)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'christian-tribune' AND t.id IN (1, 7, 12, 21);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('chinese-standard-bible', 'zh-Hant', '聖經中文標準譯本', '線上閱讀中文標準譯本，支援簡繁切換、經文對照和聽讀。', '從首頁的「開始閱讀」進入，選擇書卷和章節。想比較同一節經文的不同譯法，可以在版本選單中選擇對照閱讀。聽讀時可按需要調整播放速度。'),
  ('chinese-standard-bible', 'en', 'Chinese Standard Bible', 'Read or listen to the Chinese Standard Bible in simplified or traditional Chinese.', 'Choose 开始阅读 on the Chinese homepage, then select a book and chapter. Use the version menu to compare passages or adjust the playback speed when listening.'),
  ('hkacm', 'zh-Hant', '香港基督徒音樂事工協會 ACM', '查找 ACM 敬拜詩歌，了解詩班培訓和詩歌使用授權。', '為崇拜或小組聚會選歌時，可以從[詩歌搜尋](https://www.hkacm.org/music/)開始。協會也有兒童詩班、少年樂隊及青年敬拜隊。若要製作歌本、錄製影音或在聚會中使用詩歌，請先查看官網的版權申請須知。'),
  ('hkacm', 'en', 'ACM Hong Kong', 'Find worship songs, choir training and music licensing information from ACM Hong Kong.', 'Browse the [song catalog](https://www.hkacm.org/music/) in Chinese to plan a worship service or small group meeting. ACM also offers children’s choirs and youth music programs. Check its licensing guidelines before printing a songbook or recording a performance.'),
  ('the-navigators', 'zh-Hant', '基督教導航會', '提供門徒訓練、小組查經、背經和禱告材料。', '導航會鼓勵信徒在日常生活中一起讀經、禱告，陪伴彼此成長。中文入口為台灣導航會，可在[資源中心](https://www.navigators.org.tw/article/all/1)閱讀文章和刊物。帶領英語小組的同工也可使用[英文查經資料](https://www.navigators.org/topic/bible-study/?post_type=resource)。'),
  ('the-navigators', 'en', 'The Navigators', 'Practical guides for one-to-one discipleship, Bible study, Scripture memory and prayer.', 'The Navigators helps Christians learn to follow Jesus alongside others. Start with the [Bible study resources](https://www.navigators.org/topic/bible-study/?post_type=resource) for a group or a one-to-one meeting. [Taiwan Navigators](https://www.navigators.org.tw/) offers articles and publications in Chinese.'),
  ('gnci', 'zh-Hant', '真証傳播', '閱讀香港信徒的生命見證，收看信仰節目和多媒體靈修短片。', '真証傳播以文字、影音和舞台劇分享福音。[見證專欄](https://www.gnci.org.hk/testimony)記錄不同背景的人如何認識耶穌，以及信仰如何影響他們的生活。想找每日靈修材料，可以看看[靈之水滴](https://www.gnci.org.hk/waterdrop)。'),
  ('gnci', 'en', 'GoodNews Communication International', 'Explore Chinese-language testimonies, devotional videos and Christian programs from Hong Kong.', 'This Hong Kong ministry shares the gospel through stories, video and theater. Read [personal testimonies](https://www.gnci.org.hk/testimony) about coming to faith in Jesus or explore the [devotional series](https://www.gnci.org.hk/waterdrop). The site is in Chinese.'),
  ('christian-weekly', 'zh-Hant', '基督教週報', '香港華人基督教聯會出版的週報，可檢索歷期報道及信仰專欄。', '《基督教週報》報道香港教會和機構的近況，也刊登牧者、神學院教師及信徒撰寫的文章。查找過去的報道時，可從「各期網頁連結」按期瀏覽，或使用「文章搜尋」查找相關主題。'),
  ('christian-weekly', 'en', 'Christian Weekly', 'Read Hong Kong church news and search past issues of this Chinese-language weekly.', 'Published by the Hong Kong Chinese Christian Churches Union, Christian Weekly pairs local church reporting with columns by pastors, seminary teachers and church members. Browse the archive by issue or search for articles by topic.'),
  ('christian-tribune', 'zh-Hant', '基督教論壇報', '關注台灣及海外華人教會，閱讀人物專訪、新聞專題和信仰見證。', '《基督教論壇報》由台灣基督教論壇基金會營運。讀者可以按台灣教會、華人教會和普世教會瀏覽新聞，也可以從「人物見證」讀到信徒在家庭、職場和宣教中的經歷。部分內容需訂閱。'),
  ('christian-tribune', 'en', 'Christian Tribune', 'News, interviews and personal stories from churches in Taiwan and Chinese communities worldwide.', 'Based in Taiwan, Christian Tribune covers local churches, overseas Chinese congregations and international Christian news. Its Chinese-language interviews explore how faith shapes family life, work and missions. Some content requires a subscription.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
