-- Add the foundation behind IntoOne to Churches and Organizations.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 232, 'heavenly-spring-mission-foundation', '天泉宣教慈善基金会', 'Heavenly Spring Mission Foundation', 'https://www.heavenlyspring.org/', '加拿大卑诗省的基督教非营利机构，支持宣教士和网络宣教事工。', '官网介绍基金会的宣教士支持与志愿者事工，也可从这里了解旗下的[合一基督](/sites/intoone)、爱祷告和磐石之家等项目。', '/site-logos/heavenly-spring-mission-foundation.png', '/site-images/heavenly-spring-mission-foundation.webp', c.id, 65, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'heavenly-spring-mission-foundation';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('heavenly-spring-mission-foundation', 'zh-Hant', '天泉宣教慈善基金會', '加拿大卑詩省的基督教非營利機構，支持宣教士和網路宣教事工。', '官網介紹基金會的宣教士支持與志工事工，也可從這裡了解旗下的[合一基督](/zh-hant/sites/intoone)、愛禱告和磐石之家等專案。'),
('heavenly-spring-mission-foundation', 'en', 'Heavenly Spring Mission Foundation', 'A Christian nonprofit in British Columbia, Canada, supporting missionaries and online ministry.', 'The foundation’s website introduces its missionary support and volunteer work, as well as projects including [IntoOne](/en/sites/intoone), iPray, and On the Rock.')
ON CONFLICT (slug, locale) DO NOTHING;
