-- Add the Messiah Reformed Theology Translation Website.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 236, 'messiah-reformed-theology', '弥赛亚改革宗神学翻译网', NULL, 'https://https.ng/', '中文改革宗学习网站，提供神学资源导航、圣经辅导课程和在线读经。', '网站汇集改革宗与福音派的中文学习资料，提供圣经辅导课程和案例，并可按主题浏览神学、释经和教会历史等资源。在线读经使用撒迦利亚王百虎译注的《原文圣经审校直译本》，网站注明该译本仍在审校中。', '/site-logos/messiah-reformed-theology.png', '/site-images/messiah-reformed-theology.webp', c.id, 37, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT sites.id, categories.id FROM sites JOIN categories ON categories.id = 1 WHERE sites.slug = 'messiah-reformed-theology';
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 13) WHERE sites.slug = 'messiah-reformed-theology';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('messiah-reformed-theology', 'zh-Hant', '彌賽亞改革宗神學翻譯網', '中文改革宗學習網站，提供神學資源導航、聖經輔導課程與線上讀經。', '網站彙集改革宗與福音派的中文學習資料，提供聖經輔導課程與案例，並可按主題瀏覽神學、釋經與教會歷史等資源。線上讀經使用撒迦利亞王百虎譯註的《原文聖經審校直譯本》，網站註明該譯本仍在審校中。'),
('messiah-reformed-theology', 'en', 'Messiah Reformed Theology Translation Website', 'A Chinese-language site with a theology directory, biblical counseling courses, and online Bible reading.', 'The site gathers Chinese-language Reformed and evangelical resources and offers biblical counseling lessons and case studies. Its directory covers theology, biblical interpretation, and church history. The online Bible uses Wang Baihu’s annotated Chinese translation, which the site identifies as a work under review.')
ON CONFLICT (slug, locale) DO NOTHING;
