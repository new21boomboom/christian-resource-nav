-- Add verified Chinese Christian media directory entries and align Christianity Today with its Chinese edition.
UPDATE sites SET name_zh = '今日基督教', short_description = '以简体中文报道全球教会、文化、信仰与公共议题。', description = '《今日基督教》简体中文网站提供基督教新闻、评论与专题内容。', updated_at = CURRENT_TIMESTAMP WHERE slug = 'christianity-today';
DELETE FROM site_tags WHERE site_id = (SELECT id FROM sites WHERE slug = 'christianity-today');
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 8, 12, 17, 21) WHERE sites.slug = 'christianity-today';

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 161, 'gospel-herald', '基督日報', 'Gospel Herald', 'https://www.gospelherald.com/', '面向華人讀者的基督教新聞媒體，報道教會、信仰與社會議題。', '基督日報是面向華人及全球基督教讀者的新聞媒體，提供教會新聞、信仰觀點和專題報道。官網介紹另有國際英文版，英文版可從其網站導覽訪問。', '/site-logos/gospel-herald.png', '/site-images/gospel-herald.webp', c.id, 21, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM categories c WHERE c.id = 6 AND NOT EXISTS (SELECT 1 FROM sites WHERE slug = 'gospel-herald');
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 7, 12, 16, 17) WHERE sites.slug = 'gospel-herald';

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 162, 'vine-media', '葡萄樹傳媒', 'Vine Media', 'https://www.vinemedia.org/', '香港基督教非牟利媒體，提供聖經入門、文章、節目與影音內容。', '葡萄樹傳媒自述為香港註冊的基督教非牟利機構，提供聖經入門、每日讀經、信仰文章、節目與影音內容。其網站也刊載關於聖靈恩賜、醫治及末世等特定靈恩取向主題，讀者可按自身教會傳統辨讀。', '/site-logos/vine-media.png', '/site-images/vine-media.webp', c.id, 22, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM categories c WHERE c.id = 6 AND NOT EXISTS (SELECT 1 FROM sites WHERE slug = 'vine-media');
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 7, 12, 16, 17) WHERE sites.slug = 'vine-media';

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('gospel-herald', 'zh-Hant', '基督日報', '面向華人讀者的基督教新聞媒體，報道教會、信仰與社會議題。', '基督日報是面向華人及全球基督教讀者的新聞媒體，提供教會新聞、信仰觀點和專題報道。官網介紹另有國際英文版，英文版可從其網站導覽訪問。'),
('gospel-herald', 'en', 'Gospel Herald', 'Chinese Christian news covering churches, faith, and public issues.', 'Gospel Herald serves Chinese-speaking Christian readers with church news, commentary, and features. Its website also identifies an international English edition, accessible through the site navigation.'),
('vine-media', 'zh-Hant', '葡萄樹傳媒', '香港基督教非牟利媒體，提供聖經入門、文章、節目與影音內容。', '葡萄樹傳媒自述為香港註冊的基督教非牟利機構，提供聖經入門、每日讀經、信仰文章、節目與影音內容。其網站也刊載關於聖靈恩賜、醫治及末世等特定靈恩取向主題，讀者可按自身教會傳統辨讀。'),
('vine-media', 'en', 'Vine Media', 'A Hong Kong Christian nonprofit offering Bible introductions, articles, programs, and videos.', 'Vine Media describes itself as a registered Hong Kong Christian nonprofit. Its site offers Bible introductions, daily readings, faith articles, programs, and videos, including content on charismatic topics such as spiritual gifts, healing, and end-times themes.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
