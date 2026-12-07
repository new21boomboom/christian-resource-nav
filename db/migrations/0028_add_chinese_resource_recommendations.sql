-- Add three verified Chinese-language resources and the official Liangyou course link.
WITH new_sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at) AS (
  VALUES
(128, 'worldwide-bible-society', '环球圣经公会', 'Worldwide Bible Society', 'https://www.wwbible.org/', '香港的中文圣经翻译与出版机构，提供多种在线译本、读经计划和研经资料。', '环球圣经公会在香港从事中文圣经翻译与出版。官网提供[《圣经新译本》](https://www.wwbible.org/%E6%96%B0%E8%AD%AF%E6%9C%AC)和《环球圣经译本》等在线阅读入口，还整理了书卷结构、辅读资料、读经计划和讲座回放。可在[机构介绍与译经原则](https://www.wwbible.org/about-us)了解其译经背景。', '/site-logos/worldwide-bible-society.png', '/site-images/worldwide-bible-society.webp', 1, 12, '2026-12-06 05:55:08', '2026-12-06 05:55:08'),
(129, 'chinese-christian-mission-australia', '澳洲中信', 'Chinese Christian Mission Australia', 'https://ccma.org.au/', '澳洲中国信徒布道会官网，提供《中信月刊》、文字事工和华人差传资讯。', '澳洲中国信徒布道会设有简体、繁体中文与英文入口，可查看《中信月刊》、英文 Challenger 刊物、订阅方式和华人差传资讯。[信仰声明](https://ccma.org.au/#faith)说明三位一体、耶稣基督的神人二性及复活等信仰立场。', '/site-logos/chinese-christian-mission-australia.png', '/site-images/chinese-christian-mission-australia.webp', 3, 29, '2026-12-06 05:55:08', '2026-12-06 05:55:08'),
(130, 'christian-life-quarterly', '生命季刊', 'Christian Life Quarterly', 'https://cclife.org/', '华语基督教刊物，提供历期杂志、读经文章、生命见证和讲道影音。', '《生命季刊》是中国基督徒生命团契的华语刊物。[杂志档案](https://cclife.org/View/Publication/115)可浏览历期内容，官网也提供读经与释经文章、生命见证、讲道影音及部分英文资源。[信仰声明](https://cclife.org/View/Article/1400)载明其对三位一体和基督受死、复活的信仰立场。', '/site-logos/christian-life-quarterly.png', '/site-images/christian-life-quarterly.webp', 6, 16, '2026-12-06 05:55:08', '2026-12-06 05:55:08')
)
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at
FROM new_sites WHERE EXISTS (SELECT 1 FROM categories WHERE categories.id = new_sites.category_id)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'worldwide-bible-society' AND t.id IN (1, 3, 7, 12, 13, 17, 21);

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'chinese-christian-mission-australia' AND t.id IN (1, 3, 12, 17);

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'christian-life-quarterly' AND t.id IN (1, 3, 8, 12, 17, 20);

UPDATE sites
SET description = '官网可按主题和语言浏览节目，包括少儿家庭、诗歌音乐、圣经讲解及课程训练，提供在线收听和播客入口。想系统学习，可从[良友圣经学院课程入口](https://729ly.net/zh-sc/content-theological-training)查阅启航、普及本科和普及进深课程。', updated_at = '2026-12-06 05:55:08'
WHERE slug = 'radio-liangyou' AND description <> '官网可按主题和语言浏览节目，包括少儿家庭、诗歌音乐、圣经讲解及课程训练，提供在线收听和播客入口。想系统学习，可从[良友圣经学院课程入口](https://729ly.net/zh-sc/content-theological-training)查阅启航、普及本科和普及进深课程。';

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
('worldwide-bible-society', 'zh-Hant', '環球聖經公會', '香港的中文聖經翻譯與出版機構，提供多種網上譯本、讀經計劃與研經資料。', '環球聖經公會在香港從事中文聖經翻譯與出版。官網提供[《聖經新譯本》](https://www.wwbible.org/%E6%96%B0%E8%AD%AF%E6%9C%AC)和《環球聖經譯本》等網上閱讀入口，亦整理了書卷結構、輔讀資料、讀經計劃與講座重溫。可在[機構簡介與譯經原則](https://www.wwbible.org/about-us)了解其譯經背景。'),
('worldwide-bible-society', 'en', 'Worldwide Bible Society', 'A Hong Kong Bible translation and publishing organization with online Bibles and study resources.', 'Worldwide Bible Society translates and publishes Chinese Bibles. Its site offers online reading, including the [Chinese New Version](https://www.wwbible.org/%E6%96%B0%E8%AD%AF%E6%9C%AC) and Worldwide Chinese Bible, along with reading plans, book outlines, study materials, and recorded talks. Its [introduction and translation principles](https://www.wwbible.org/about-us) explain the work behind the translations.'),
('chinese-christian-mission-australia', 'zh-Hant', '澳洲中信', '澳洲中國信徒佈道會官網，提供《中信月刊》、文字事工與華人差傳資訊。', '澳洲中國信徒佈道會設有繁體、簡體中文與英文入口，可查看《中信月刊》、英文 Challenger 刊物、訂閱方式與華人差傳資訊。[信仰宣言](https://ccma.org.au/#faith)說明三位一體、耶穌基督的神人二性及復活等信仰立場。'),
('chinese-christian-mission-australia', 'en', 'Chinese Christian Mission Australia', 'An Australian Chinese Christian mission with magazines and information about mission work.', 'Chinese Christian Mission Australia offers Traditional Chinese, Simplified Chinese, and English pages. Find Chinese Today, the English-language Challenger magazine, subscription information, and details of its mission work. Its [statement of faith](https://ccma.org.au/#faith) affirms the Trinity, Christ’s deity and humanity, and his resurrection.'),
('christian-life-quarterly', 'zh-Hant', '生命季刊', '華語基督教刊物，提供歷期雜誌、讀經文章、生命見證與講道影音。', '《生命季刊》是中國基督徒生命團契的華語刊物。[雜誌檔案](https://cclife.org/View/Publication/115)可瀏覽歷期內容，官網亦提供讀經與釋經文章、生命見證、講道影音及部分英文資源。[信仰聲明](https://cclife.org/View/Article/1400)載明其對三位一體和基督受死、復活的信仰立場。'),
('christian-life-quarterly', 'en', 'Christian Life Quarterly', 'A Chinese Christian magazine with past issues, Bible teaching, testimonies, and sermons.', 'Christian Life Quarterly is a Chinese-language magazine published by Chinese Christian Life Fellowship. Browse the [magazine archive](https://cclife.org/View/Publication/115), articles on Bible reading and interpretation, testimonies, sermons, and selected English resources. Its [statement of faith](https://cclife.org/View/Article/1400) affirms the Trinity and Christ’s death and resurrection.'),
('radio-liangyou', 'zh-Hant', '良友電臺', '華語廣播電臺，提供少兒、家庭、查經和訓練節目。', '官網可按主題和語言瀏覽節目，包括少兒家庭、詩歌音樂、聖經講解及課程訓練，提供線上收聽和播客入口。想有系統地學習，可從[良友聖經學院課程入口](https://729ly.net/zh-sc/content-theological-training)查閱啟航、普及本科與普及進深課程。'),
('radio-liangyou', 'en', 'Radio Liangyou', 'Chinese radio with Bible teaching, training, and programs for children and families.', 'Browse programs by topic and language, including family life, worship music, Bible teaching, and training. Listen online or follow a podcast. For structured study, see the [Liangyou Theological Seminary course page](https://729ly.net/zh-sc/content-theological-training) for introductory, undergraduate, and advanced courses.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description
FROM copy WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO UPDATE SET
  display_name = excluded.display_name,
  short_description = excluded.short_description,
  description = excluded.description;
