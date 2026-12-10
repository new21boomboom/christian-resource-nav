-- Add the Shigeben hymnbook website and its official download page.
INSERT INTO sites (id, slug, name_zh, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 160, 'shigeben', '诗歌本', 'https://shigeben.xyz/', '以歌谱为主的中文圣诗工具，收录多地诗歌本，提供手机和电脑版本。', '诗歌本以歌谱为主、歌曲为辅，面向教会聚会和诗歌敬拜，已收录多地诗歌本。官网下载页提供 Android、HarmonyOS、iPhone/iPad、Windows 和 macOS 等版本；网站说明 iOS 版未上架中国大陆 App Store，并列出可用的安装方式。请按设备选择版本并留意页面说明。前往[诗歌本官网下载页](https://appsky.icu/#/hymn)。', '/site-logos/shigeben.png', '/site-images/shigeben-cover.webp', c.id, 17, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT id, 5 FROM sites WHERE slug = 'shigeben';

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'shigeben' AND tags.id IN (1, 11, 12, 14, 16, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'shigeben', 'zh-Hant', '詩歌本', '以歌譜為主的中文聖詩工具，收錄多地詩歌本，提供手機和電腦版本。', '詩歌本以歌譜為主、歌曲為輔，面向教會聚會和詩歌敬拜，已收錄多地詩歌本。官網下載頁提供 Android、HarmonyOS、iPhone/iPad、Windows 和 macOS 等版本；網站說明 iOS 版未上架中國大陸 App Store，並列出可用的安裝方式。請按裝置選擇版本並留意頁面說明。前往[詩歌本官方下載頁](https://appsky.icu/#/hymn)。' FROM sites WHERE slug = 'shigeben'
UNION ALL
SELECT 'shigeben', 'en', 'Shigeben Hymnbook', 'A Chinese hymnbook tool with sheet music collections and mobile and desktop versions.', 'Shigeben is a Chinese-language hymnbook and worship-song tool built around sheet music for church gatherings. Its download page lists Android, HarmonyOS, iPhone/iPad, Windows, and macOS versions. The site notes that the iOS app is not listed on the mainland China App Store and provides installation guidance. Choose the version for your device and follow the official instructions on the [download page](https://appsky.icu/#/hymn).' FROM sites WHERE slug = 'shigeben'
ON CONFLICT (slug, locale) DO NOTHING;
