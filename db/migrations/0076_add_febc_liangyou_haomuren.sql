-- Add FEBC Hong Kong, Liangyou Theological Seminary and Haomuren.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 183, 'febc-hong-kong', '香港远东广播', 'FEBC Hong Kong', 'https://www.febchk.org/zh/', '香港远东广播公司的官网，提供广播宣教资讯、灵修文章与代祷资料。', '香港远东广播公司的官网，提供广播宣教资讯、灵修文章与代祷资料。官网也提供机构刊物，以及良友电台和良友圣经学院入口。', '/site-logos/febc-hong-kong.png', '/site-images/febc-hong-kong.webp', c.id, 43, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 7, 12, 16, 17) WHERE sites.slug = 'febc-hong-kong';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('febc-hong-kong', 'zh-Hant', '香港遠東廣播', '香港遠東廣播公司的官網，提供廣播宣教資訊、靈修文章與代禱資料。', '香港遠東廣播公司的官網，提供廣播宣教資訊、靈修文章與代禱資料。官網也提供機構刊物，以及良友電台和良友聖經學院入口。'),
('febc-hong-kong', 'en', 'FEBC Hong Kong', 'The official site of FEBC Hong Kong offers ministry updates, devotionals and prayer resources.', 'The official site of FEBC Hong Kong offers ministry updates, devotionals and prayer resources. It also features publications and links to Radio Liangyou and Liangyou Theological Seminary.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 184, 'liangyou-theological-seminary', '良友圣经学院', 'Liangyou Theological Seminary', 'https://lts33.net/elearn/servlet/elearn.Wehome', '提供启航、普及本科、普及进深和延伸课程的华语圣经学习平台。', '提供启航、普及本科、普及进深和延伸课程的华语圣经学习平台。可从学院官网查阅课程与入学安排，收听教学节目并下载学习资料。', '/site-logos/liangyou-theological-seminary.png', '/site-images/liangyou-theological-seminary.webp', c.id, 28, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'liangyou-theological-seminary';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('liangyou-theological-seminary', 'zh-Hant', '良友聖經學院', '提供啟航、普及本科、普及進深和延伸課程的華語聖經學習平台。', '提供啟航、普及本科、普及進深和延伸課程的華語聖經學習平台。可從學院官網查閱課程與入學安排，收聽教學節目並下載學習資料。'),
('liangyou-theological-seminary', 'en', 'Liangyou Theological Seminary', 'Chinese-language Bible and theology courses, with introductory, advanced and extension options.', 'Chinese-language Bible and theology courses, with introductory, advanced and extension options. Browse courses and admission information, listen to lessons and download study materials.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 185, 'haomuren', '好牧人网站', '', 'https://www.haomuren.net/', '按圣经经卷整理的华语音频查经网站，也提供有声灵修与和合本朗诵。', '按圣经经卷整理的华语音频查经网站，也提供有声灵修与和合本朗诵。可按旧约和新约经卷浏览不同讲员的查经系列，也可收听主题讲座。', '/site-logos/haomuren.png', '/site-images/haomuren.webp', c.id, 15, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12) WHERE sites.slug = 'haomuren';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('haomuren', 'zh-Hant', '好牧人網站', '按聖經經卷整理的華語音頻查經網站，也提供有聲靈修與和合本朗誦。', '按聖經經卷整理的華語音頻查經網站，也提供有聲靈修與和合本朗誦。可按舊約和新約經卷瀏覽不同講員的查經系列，也可收聽主題講座。'),
('haomuren', 'en', 'Haomuren', 'Chinese audio Bible studies organized by book, with audio devotionals and Bible readings.', 'Chinese audio Bible studies organized by book, with audio devotionals and Bible readings. Browse Old and New Testament study series by different speakers, or listen to topical talks.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
