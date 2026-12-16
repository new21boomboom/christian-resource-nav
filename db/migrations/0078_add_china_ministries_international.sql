-- Add China Ministries International to Churches and Organizations.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 186, 'china-ministries-international', '中国福音会（CMI）', 'China Ministries International', 'https://cmiusca.org/', '华人宣教机构，提供华人教会历史文章、宣教资讯、电子期刊和讲座。', '中国福音会（CMI）的官网设有中英文入口，可浏览华人教会历史资料、宣教资讯及电子期刊，也可查阅赵天恩牧师的讲座。', '/site-logos/china-ministries-international.png', '/site-images/china-ministries-international.webp', c.id, 44, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (1, 3, 8, 12, 16, 17) WHERE sites.slug = 'china-ministries-international';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('china-ministries-international', 'zh-Hant', '中國福音會（CMI）', '華人宣教機構，提供華人教會歷史文章、宣教資訊、電子期刊和講座。', '中國福音會（CMI）的官網設有中英文入口，可瀏覽華人教會歷史資料、宣教資訊及電子期刊，也可查閱趙天恩牧師的講座。'),
('china-ministries-international', 'en', 'China Ministries International (CMI)', 'A Chinese Christian mission with church history articles, missions news, online periodicals and lectures.', 'The China Ministries International website has Chinese and English sections. It offers resources on Chinese church history, missions updates, online periodicals and lectures by Pastor Jonathan Chao.')
ON CONFLICT (slug, locale) DO UPDATE SET display_name=excluded.display_name, short_description=excluded.short_description, description=excluded.description;
