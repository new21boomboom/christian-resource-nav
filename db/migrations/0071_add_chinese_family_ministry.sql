-- Add Chinese Family Ministry to online learning.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 169, 'chinese-family-ministry', '华人家庭事工', 'Chinese Family Ministry (CFM)', 'https://www.chinesefamily.org/', '提供华语圣经辅导在线课程、辅导工具及婚姻家庭资源。', '华人家庭事工（CFM）自 2018 年开展线上圣经辅导培训，官网介绍了获授权翻译的圣经辅导课程，以及团队自制的华语课程。读者也可以查阅婚姻家庭文章和辅导工具。', '/site-logos/chinese-family-ministry.png', '/site-images/chinese-family-ministry.webp', c.id, 26, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 16, 17) WHERE sites.slug = 'chinese-family-ministry';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('chinese-family-ministry', 'zh-Hant', '華人家庭事工', '提供華語聖經輔導線上課程、輔導工具及婚姻家庭資源。', '華人家庭事工（CFM）自 2018 年開展線上聖經輔導培訓，官網介紹了獲授權翻譯的聖經輔導課程，以及團隊自製的華語課程。讀者也可查閱婚姻家庭文章和輔導工具。'),
('chinese-family-ministry', 'en', 'Chinese Family Ministry (CFM)', 'Chinese-language biblical counseling courses, counseling tools, and marriage and family resources.', 'Chinese Family Ministry (CFM) has offered online biblical counseling training since 2018. Its website describes courses translated with permission alongside its own Chinese-language courses, and offers counseling tools and articles on marriage and family.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
