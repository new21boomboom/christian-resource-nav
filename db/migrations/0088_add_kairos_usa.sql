-- Add Kairos to Media and Community and Online Learning.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 234, 'kairos-usa', '开路者国际传播协会', 'Kairos Communication Service International', 'https://www.kairos-usa.org/zh-CN', '面向华人的基督教媒体与门徒培训平台，提供灵修、查经和影音课程。', '开路者于美国洛杉矶成立，是跨宗派的基督教媒体事工。中文官网可浏览灵修文章、查经材料、节目和播客，也可以从装备中心查找课程与门徒培训资源。', '/site-logos/kairos-usa.png', '/site-images/kairos-usa.webp', c.id, 34, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'kairos-usa';
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT sites.id, categories.id FROM sites JOIN categories ON categories.id = 2 WHERE sites.slug = 'kairos-usa';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('kairos-usa', 'zh-Hant', '開路者國際傳播協會', '面向華人的基督教媒體與門徒培訓平台，提供靈修、查經和影音課程。', '開路者於美國洛杉磯成立，是跨宗派的基督教媒體事工。中文官網可瀏覽靈修文章、查經材料、節目和 Podcast，也可以從裝備中心查找課程與門徒培訓資源。'),
('kairos-usa', 'en', 'Kairos Communication Service International', 'A Chinese Christian media and discipleship ministry offering devotionals, Bible studies, and video courses.', 'Founded in Los Angeles, Kairos is an interdenominational Christian media ministry. Its Chinese site offers devotionals, Bible study materials, shows, and podcasts. The resource center provides courses and discipleship training materials.')
ON CONFLICT (slug, locale) DO NOTHING;
