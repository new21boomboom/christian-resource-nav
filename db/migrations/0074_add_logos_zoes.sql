-- Add Logos Zoes to Online Learning.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 181, 'logoszoes', '生命之道', '', 'https://logoszoes.org/', '杨全荣牧师的华语释经讲道网站，按圣经经卷整理讲道、文字稿和读经计划。', '生命之道汇集杨全荣牧师的华语释经讲道与文字信息。读者可按圣经经卷查阅内容，也可浏览读经计划和网站的[信仰告白](https://logoszoes.org/our-belief/)。', '/site-logos/logoszoes.png', '/site-images/logoszoes.webp', c.id, 27, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 18) WHERE sites.slug = 'logoszoes';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('logoszoes', 'zh-Hant', '生命之道', '楊全榮牧師的華語釋經講道網站，按聖經經卷整理講道、文字稿和讀經計畫。', '生命之道彙集楊全榮牧師的華語釋經講道與文字信息。讀者可按聖經經卷查閱內容，也可瀏覽讀經計畫和網站的[信仰告白](https://logoszoes.org/our-belief/)。'),
('logoszoes', 'en', 'Logos Zoes', 'Chinese-language expository sermons, transcripts and Bible reading plans.', 'Logos Zoes collects Pastor Yang Quanrong’s Chinese-language expository sermons and written messages. Browse by book of the Bible, explore reading plans or read the site’s [statement of faith](https://logoszoes.org/our-belief/).')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
