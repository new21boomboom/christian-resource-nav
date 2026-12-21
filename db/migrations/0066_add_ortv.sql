-- Add Overseas Radio and Television (ORTV), a Taiwanese Christian media organization.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 164, 'ortv', '救世传播协会（ORTV）', 'Overseas Radio and Television (ORTV) Inc.', 'https://www.ortv.com/', '台湾基督教非营利媒体机构，提供广播、影音、诗歌与信仰节目。', '基督教救世传播协会（ORTV）自述于 1960 年在台北成立，是非营利基督教媒体机构，以广播、电视及网络内容向华人传扬福音。官网提供节目、影音、诗歌与相关事工资讯，并设有英文页面。', '/site-logos/ortv.png', '/site-images/ortv.webp', c.id, 24, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM categories c WHERE c.id = 6 AND NOT EXISTS (SELECT 1 FROM sites WHERE slug = 'ortv');
INSERT OR IGNORE INTO site_extra_categories (site_id, category_id) SELECT sites.id, 7 FROM sites WHERE sites.slug = 'ortv';
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 7, 12, 16, 17) WHERE sites.slug = 'ortv';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('ortv', 'zh-Hant', '救世傳播協會（ORTV）', '台灣基督教非牟利媒體機構，提供廣播、影音、詩歌與信仰節目。', '基督教救世傳播協會（ORTV）自述於 1960 年在台北成立，是非牟利基督教媒體機構，以廣播、電視及網路內容向華人傳揚福音。官網提供節目、影音、詩歌與相關事工資訊，並設有英文頁面。'),
('ortv', 'en', 'Overseas Radio and Television (ORTV) Inc.', 'A Taiwanese Christian nonprofit offering broadcasts, videos, music, and faith programs.', 'Overseas Radio and Television (ORTV) describes itself as a Christian nonprofit founded in Taipei in 1960. It uses radio, television, and online media to share Christian programming with Chinese-speaking audiences. Its website features programs, videos, music, ministry information, and English-language pages.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
