-- Add the faith.tools directory to Apps and Software.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, availability_status, mainland_access_status, featured, published, created_at, updated_at)
SELECT 233, 'faith-tools', 'FaithTools 基督教应用目录', 'faith.tools', 'https://faith.tools/', '英文基督教应用目录，可查找圣经、祷告、灵修与教会事工工具。', 'faith.tools 是由 Cameron Pak 创办的英文资源目录，整理圣经阅读、祷告、灵修及教会事工相关的应用和数字工具。可通过各条目的链接查看应用详情和获取方式。', '/site-logos/faith-tools.png', '/site-images/faith-tools.webp', c.id, 11, 'UNTESTED', 'UNTESTED', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM categories c WHERE c.id = 5
ON CONFLICT (slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id, tag_id) SELECT sites.id, tags.id FROM sites JOIN tags ON tags.id IN (3, 8, 12, 16) WHERE sites.slug = 'faith-tools';
INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
('faith-tools', 'zh-Hant', 'FaithTools 基督教應用程式目錄', '英文基督教應用程式目錄，可查找聖經、禱告、靈修與教會事工工具。', 'faith.tools 是由 Cameron Pak 創辦的英文資源目錄，整理聖經閱讀、禱告、靈修及教會事工相關的應用程式和數位工具。可透過各條目的連結查看應用程式詳情與取得方式。'),
('faith-tools', 'en', 'faith.tools', 'A directory of Christian apps for Bible reading, prayer, devotionals, and church ministry.', 'Founded by Cameron Pak, faith.tools curates apps and digital resources for Bible reading, prayer, devotionals, and church ministry. Individual listings link to more information and ways to get each app.')
ON CONFLICT (slug, locale) DO NOTHING;
