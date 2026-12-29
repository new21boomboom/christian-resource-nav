INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 322, 'cgn-chinese','CGN 中文台',NULL,'https://chinese.cgntv.net/',NULL,'观看中文讲道、灵修和儿童节目，支持直播与回看。','CGN 中文台全天直播基督教节目，也提供点播。每天读经时，可以跟着《活泼的生命》灵修；陪孩子读圣经时，可以一起看《圣经乐园》。点播区还有崇拜实况、神学讲座和家庭见证。','/site-logos/cgn-chinese-e07323308cd1.webp','/site-images/cgn-chinese-babab1252e06.webp','["/site-images/cgn-chinese-babab1252e06.webp"]','["/site-images/cgn-chinese-babab1252e06.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 323, 'voice-of-salvation','救恩之声广播中心','Voice of Salvation','https://www.vos.org.tw/index.aspx','https://www.vos.org.tw/en/index.aspx','收听华语福音广播、生命见证、有声书和广播剧。','救恩之声广播中心于 1974 年在台湾成立。节目按主题分类，家长可以在「儿童天地」找故事，也可以到「婚姻家庭」听夫妻和亲子话题。想系统学习圣经，可查看[圣经函授课程](https://www.vos.org.tw/profile3.aspx)。

[官方 App 介绍](https://www.vos.org.tw/News_detail.aspx?NewsID=N1oPzjetrhVYUP5zxI%2bHrw%3d%3d) · [Google Play](https://play.google.com/store/apps/details?id=tw.thinkyes.vos)','/site-logos/voice-of-salvation-bb2276ca0d2e.webp','/site-images/voice-of-salvation-b3ac0b8e3a3b.webp','["/site-images/voice-of-salvation-b3ac0b8e3a3b.webp"]','["/site-images/voice-of-salvation-en-96aeb3b8c809.webp"]', 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 324, 'mfci','少数民族宣教中心','MFCI','https://mfci.cc/','https://mfci.cc/?lang=en','了解跨文化宣教事工，按族群查找代祷资料。','少数民族宣教中心（MFCI）关注较少有机会听到福音的族群。准备宣教祷告会时，可以从[未得之民代祷地图](https://mfci.cc/prayer-map/)认识一个族群，再结合差会的代祷信和季刊，了解当地的需要。官网也介绍 M2M 宣教事工和差会的信仰宣言。','/site-logos/mfci-9df94a217490.webp','/site-images/mfci-3092918a90a0.webp','["/site-images/mfci-3092918a90a0.webp"]','["/site-images/mfci-en-e468001b79c5.webp"]', 3, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'cgn-chinese' AND t.id IN (1, 7, 12, 17)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'voice-of-salvation' AND t.id IN (1, 3, 7, 12, 14, 17)
UNION ALL
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'mfci' AND t.id IN (1, 3, 11, 12, 17, 24);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('cgn-chinese', 'zh-Hant', 'CGN 中文台', '觀看中文講道、靈修和兒童節目，支援直播與回看。', 'CGN 中文台全天直播基督教節目，也提供隨選影片。每天讀經時，可以跟著《活潑的生命》靈修；陪孩子讀聖經時，可以一起看《聖經樂園》。隨選影片區還有崇拜實況、神學講座和家庭見證。'),
  ('cgn-chinese', 'en', 'CGN Chinese', 'Chinese-language Christian television, live and on demand.', 'CGN Chinese streams Christian programs around the clock. Its on-demand library includes daily devotionals, Bible stories for children, worship services, theology lectures and family testimonies. The site offers Simplified and Traditional Chinese menus.'),
  ('voice-of-salvation', 'zh-Hant', '救恩之聲廣播中心', '收聽華語福音廣播、生命見證、有聲書和廣播劇。', '救恩之聲廣播中心於 1974 年在台灣成立。節目按主題分類，家長可以在「兒童天地」找故事，也可以到「婚姻家庭」聽夫妻和親子話題。想系統學習聖經，可查看[聖經函授課程](https://www.vos.org.tw/profile3.aspx)。

[官方 App 介紹](https://www.vos.org.tw/News_detail.aspx?NewsID=N1oPzjetrhVYUP5zxI%2bHrw%3d%3d) · [Google Play](https://play.google.com/store/apps/details?id=tw.thinkyes.vos)'),
  ('voice-of-salvation', 'en', 'Voice of Salvation', 'Christian radio, testimonies, audiobooks and audio dramas in Chinese.', 'Founded in Taiwan in 1974, Voice of Salvation produces Christian radio programs for Chinese-speaking listeners. Browse the [Chinese program directory](https://www.vos.org.tw/index.aspx) for children’s stories, family discussions, devotional readings and audio dramas. The center also offers Bible correspondence courses.

[App information in Chinese](https://www.vos.org.tw/News_detail.aspx?NewsID=N1oPzjetrhVYUP5zxI%2bHrw%3d%3d) · [Google Play](https://play.google.com/store/apps/details?id=tw.thinkyes.vos)'),
  ('mfci', 'zh-Hant', '少數民族宣教中心', '了解跨文化宣教事工，按族群查找代禱資料。', '少數民族宣教中心（MFCI）關注較少有機會聽到福音的族群。準備宣教禱告會時，可以從[未得之民代禱地圖](https://mfci.cc/prayer-map/)認識一個族群，再結合差會的代禱信和季刊，了解當地的需要。官網也介紹 M2M 宣教事工和差會的信仰宣言。'),
  ('mfci', 'en', 'Minorities for Christ International', 'Explore cross-cultural missions and find prayer resources for unreached people groups.', 'Minorities for Christ International (MFCI) focuses on people groups with limited access to the gospel. Start with the [Prayer Map](https://mfci.cc/prayer-map/?lang=en) to select a group for a church prayer meeting. The site also explains the M2M missionary program and the organization’s statement of faith.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
