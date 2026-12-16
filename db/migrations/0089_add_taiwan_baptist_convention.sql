-- Add Taiwan Baptist Convention to Churches and Organizations.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 235, 'taiwan-baptist-convention', '中华基督教浸信会联会', 'Taiwan Baptist Convention', 'https://www.twbap.org.tw/', '台湾浸信会的联会官网，提供教会名录、各地事工资讯和活动公告。', '联会于1954年成立。官网可查询台湾各地的浸信会堂会，浏览联会历史、信仰立场、各部门事工和宣教消息。', '/site-logos/taiwan-baptist-convention.png', '/site-images/taiwan-baptist-convention.webp', c.id, 66, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'taiwan-baptist-convention';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('taiwan-baptist-convention', 'zh-Hant', '中華基督教浸信會聯會', '台灣浸信會的聯會官網，提供教會名錄、各地事工資訊和活動公告。', '聯會於1954年成立。官網可查詢台灣各地的浸信會堂會，瀏覽聯會歷史、信仰立場、各部門事工和宣教消息。'),
('taiwan-baptist-convention', 'en', 'Taiwan Baptist Convention', 'The official site of Taiwan’s Baptist convention, with a church directory and ministry updates.', 'Founded in 1954, the convention provides a directory of Baptist congregations across Taiwan. Its website also shares the convention’s history, beliefs, ministry information, and mission news.')
ON CONFLICT (slug, locale) DO NOTHING;
