-- Add SPARKS Chinese Bible platform.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 237, 'sparks-bible', '火花 SPARKS', 'SPARKS', 'https://www.sparks.bible/#/index', '中文圣经数字平台，提供多译本对照、原文查阅与研经资料。', '火花由英国及海外圣经公会与联合圣经公会共同创立。在线读经提供 60 多种免费译本。读经区支持查看中文译本并与圣经原文对照，另有圣经背景百科、研经课程和火花 AI。中文圣经时间轴梳理不同时期的译本及其历史背景。', '/site-logos/sparks-bible.png', '/site-images/sparks-bible.webp', c.id, 18, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO UPDATE SET short_description = excluded.short_description, description = excluded.description, updated_at = excluded.updated_at;
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT sites.id, categories.id FROM sites JOIN categories ON categories.id = 2 WHERE sites.slug = 'sparks-bible';
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 12, 13, 16, 17) WHERE sites.slug = 'sparks-bible';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('sparks-bible', 'zh-Hant', '火花 SPARKS', '中文聖經數位平台，提供多譯本對照、原文查閱與研經資料。', '火花由英國及海外聖經公會與聯合聖經公會共同創立。線上讀經提供 60 多種免費譯本。讀經區支援查看中文譯本並與聖經原文對照，另有聖經背景百科、研經課程與火花 AI。中文聖經時間軸梳理不同時期的譯本及其歷史背景。'),
('sparks-bible', 'en', 'SPARKS', 'A Chinese-language Bible platform with parallel translations, original-language texts, and study resources.', 'SPARKS was founded jointly by the British and Foreign Bible Society and United Bible Societies. It offers over 60 free Bible translations and lets readers compare Chinese translations with the original-language texts. It also offers a Bible encyclopedia, study courses, and an AI feature. A timeline traces the history of Chinese Bible translations.')
ON CONFLICT (slug, locale) DO UPDATE SET short_description = excluded.short_description, description = excluded.description;
