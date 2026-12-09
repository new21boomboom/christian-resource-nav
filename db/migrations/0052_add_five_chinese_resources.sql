-- Add five reviewed Chinese-language Christian resources.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT '148', 'institute-advanced-studies-chinese-christianity', '中华基督教高等研究院', 'Institute for Advanced Studies in Chinese Christianity', 'https://www.iasccglobal.org/', '推动华语神学研究与教育，连接学术、神学院和教会牧养。', '中华基督教高等研究院关注华语神学研究和神学教育，官网介绍其学术平台、师资与教会服事目标，并发布研究中心、奖学金及相关活动资讯。可查看[研究院介绍](https://www.iasccglobal.org/about-us/)及各项目详情。', '/site-logos/iascc-logo.png', '/site-images/iascc-cover.webp', c.id, '35', '2026-12-10 11:00:00', '2026-12-10 11:00:00' FROM categories c WHERE c.id = 4
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT '149', 'hsin-yi-friendship-presbyterian-church', '台北信友堂', 'Hsin-Yi Friendship Presbyterian Church in Taipei', 'https://www.hfpchurch.org.tw/', '台北长老会教会，提供聚会、团契、装备课程、讲道与教会消息。', '台北信友堂官网提供主日崇拜、团契生活、装备课程、讲道影音及教会消息。教会公开说明其福音派长老会立场，并陈述对三一神、耶稣基督道成肉身、受死与复活的信仰。可参阅[认识信友堂与信仰说明](https://www.hfpchurch.org.tw/%e9%97%9c%e6%96%bc%e4%bf%a1%e5%8f%8b%e5%a0%82/)。', '/site-logos/hfpchurch-logo.png', '/site-images/hfpchurch-cover.webp', c.id, '40', '2026-12-10 11:00:00', '2026-12-10 11:00:00' FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT '150', 'yisila-expository-preaching', '以斯拉释经讲道网', '以斯拉·释经讲道网', 'https://www.yisila.net/', '按圣经卷册和主题整理释经讲道、查经与讲道训练资料。', '以斯拉释经讲道网设有圣经卷册索引、讲章典藏、查经资料、释经与讲道方法、教会历史及信徒见证等栏目。部分内容注明讲员或作者，原文版权与转载范围请以各内容页面说明为准。', '/site-logos/yisila-logo.png', '/site-images/yisila-sermon.webp', c.id, '14', '2026-12-10 11:00:00', '2026-12-10 11:00:00' FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT '151', 'jingjie-christian-media', '境界', 'Jingjie', 'https://jingjie.online/', '华语基督教媒体，提供信仰见证、人物访谈、时评、音频与原创内容。', '《境界》持续发布华语文章、人物访谈、见证、信仰反思、家庭与社会议题内容，并提供播客、音频及视频栏目。网站页面标注内容版权；转载或使用请遵循原站说明。', '/site-logos/jingjie-logo.png', '/site-images/jingjie-cover.webp', c.id, '19', '2026-12-10 11:00:00', '2026-12-10 11:00:00' FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT '152', 'hear-and-see-audio-publisher', '听见', 'Hear and See', 'https://hearandsee.org/', '基督教有声出版社，以普通话、粤语和闽南语分享生命故事与福音音频。', '《听见》基督教有声出版社自述于2004年成立，是非营利福音机构，提供真实故事、网络电台和原创诗歌等音频内容。其[信仰宣言](https://hearandsee.org/about/)涵盖三一神、耶稣基督道成肉身、受死与复活等核心信仰。网站注明出版内容受版权保护，下载限个人聆听或团契使用。', '/site-logos/hearandsee.png', '/site-images/hearandsee-cover.webp', c.id, '20', '2026-12-10 11:00:00', '2026-12-10 11:00:00' FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT id, 2 FROM sites WHERE slug = 'yisila-expository-preaching';

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE
  (s.slug = 'institute-advanced-studies-chinese-christianity' AND t.id IN (1,3,5,11,12,16,17)) OR
  (s.slug = 'hsin-yi-friendship-presbyterian-church' AND t.id IN (1,7,12,16,17)) OR
  (s.slug = 'yisila-expository-preaching' AND t.id IN (1,12)) OR
  (s.slug = 'jingjie-christian-media' AND t.id IN (1,12)) OR
  (s.slug = 'hear-and-see-audio-publisher' AND t.id IN (1,12,16,17));

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('institute-advanced-studies-chinese-christianity', 'zh-Hant', '中華基督教高等研究院', '推動華語神學研究與教育，連結學術、神學院和教會牧養。', '中華基督教高等研究院關注華語神學研究和神學教育，官網介紹其學術平台、師資與教會服事目標，並發布研究中心、獎學金及相關活動資訊。可查看[研究院介紹](https://www.iasccglobal.org/about-us/)及各項目詳情。'),
('institute-advanced-studies-chinese-christianity', 'en', 'Institute for Advanced Studies in Chinese Christianity', 'Advancing Chinese-language theological research and education in connection with churches and seminaries.', 'The Institute for Advanced Studies in Chinese Christianity presents its academic platform, theological education goals, research centers, scholarships, and related updates. See the [institute overview](https://www.iasccglobal.org/about-us/) for its stated vision and work.'),
('hsin-yi-friendship-presbyterian-church', 'zh-Hant', '台北信友堂', '台北長老會教會，提供聚會、團契、裝備課程、講道與教會消息。', '台北信友堂官網提供主日崇拜、團契生活、裝備課程、講道影音及教會消息。教會公開說明其福音派長老會立場，並陳述對三一神、耶穌基督道成肉身、受死與復活的信仰。可參閱[認識信友堂與信仰說明](https://www.hfpchurch.org.tw/%e9%97%9c%e6%96%bc%e4%bf%a1%e5%8f%8b%e5%A0%82/)。'),
('hsin-yi-friendship-presbyterian-church', 'en', 'Hsin-Yi Friendship Presbyterian Church in Taipei', 'A Taipei Presbyterian church with worship, fellowship, classes, sermons, and church updates.', 'The church website offers worship information, fellowship groups, training classes, sermons, and news. It describes its position as evangelical Presbyterian and states its beliefs concerning the triune God, Christ’s incarnation, death, and resurrection. See its [introduction and statement of faith](https://www.hfpchurch.org.tw/%e9%97%9c%e6%96%bc%e4%bf%a1%e5%8f%8b%e5%A0%82/).'),
('yisila-expository-preaching', 'zh-Hant', '以斯拉釋經講道網', '按聖經卷冊和主題整理釋經講道、查經與講道訓練資料。', '以斯拉釋經講道網設有聖經卷冊索引、講章典藏、查經資料、釋經與講道方法、教會歷史及信徒見證等欄目。部分內容註明講員或作者，原文版權與轉載範圍請以各內容頁面說明為準。'),
('yisila-expository-preaching', 'en', 'Yisila Expository Preaching', 'An index of Bible-based sermons, study resources, and preaching materials organized by book and topic.', 'Yisila organizes Bible-book indexes, sermon archives, study resources, expository and preaching methods, church history, and testimonies. Individual pages identify authors or speakers where provided; consult each page for copyright and reuse terms.'),
('jingjie-christian-media', 'zh-Hant', '境界', '華語基督教媒體，提供信仰見證、人物訪談、時評、音訊與原創內容。', '《境界》持續發布華語文章、人物訪談、見證、信仰反思、家庭與社會議題內容，並提供播客、音訊及影片欄目。網站頁面標註內容版權；轉載或使用請遵循原站說明。'),
('jingjie-christian-media', 'en', 'Jingjie Christian Media', 'Chinese-language Christian media featuring testimonies, interviews, commentary, audio, and original articles.', 'Jingjie publishes Chinese-language articles, interviews, testimonies, faith reflections, and family and social topics, along with podcast, audio, and video programs. Copyright notices appear on the website; follow the original site’s terms for reuse.'),
('hear-and-see-audio-publisher', 'zh-Hant', '聽見', '基督教有聲出版社，以普通話、粵語和閩南語分享生命故事與福音音訊。', '《聽見》基督教有聲出版社自述於2004年成立，是非營利福音機構，提供真實故事、網路電台和原創詩歌等音訊內容。其[信仰宣言](https://hearandsee.org/about/)涵蓋三一神、耶穌基督道成肉身、受死與復活等核心信仰。網站註明出版內容受版權保護，下載限個人聆聽或團契使用。'),
('hear-and-see-audio-publisher', 'en', 'Hear and See', 'A Christian audio publisher sharing life stories and gospel programs in Mandarin, Cantonese, and Taiwanese Hokkien.', 'Hear and See describes itself as a nonprofit Christian audio publisher founded in 2004. It offers real-life stories, online radio, and original poetry. Its [statement of faith](https://hearandsee.org/about/) affirms the triune God and Christ’s incarnation, death, and resurrection. The site reserves copyright and limits downloads to personal or fellowship use.');