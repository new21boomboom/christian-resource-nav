-- Add Pengyou Lingting, its official download page, and user-confirmed mainland access.
INSERT INTO sites (id, slug, name_zh, url, short_description, description, logo_path, image_path, app_store_url, mainland_access_status, availability_status, availability_checked_at, category_id, position, created_at, updated_at)
SELECT 133, 'pengyou-lingting', '朋友聆听', 'https://pylt.us/', '汇集良友电台节目、中英文有声圣经、灵修和讲道的收听应用。', '朋友聆听收录良友电台节目、好牧人经文解析、灵修和神学讲座，也提供中英文圣经文字和音频。[官方下载页](https://lysh.azureedge.net/lysh/share/share.html)列出 Android、iOS、Windows 和 macOS 的安装入口。iOS 链接指向美国区 App Store，商店可用性取决于 Apple 账号地区。', '/site-logos/pengyou-lingting.png', '/site-images/pengyou-lingting.webp', 'https://apps.apple.com/us/app/id1458504245', 'ACCESSIBLE', 'DIRECT', '2026-12-06T09:20:33.702Z',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0), '2026-12-06 09:20:33', '2026-12-06 09:20:33'
FROM categories c WHERE c.id = 5
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'pengyou-lingting' AND t.id IN (1, 14, 15, 16, 20);

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
  ('pengyou-lingting', 'zh-Hant', '朋友聆聽', '收錄良友電臺節目、中英文有聲聖經、靈修與講道的收聽應用程式。', '朋友聆聽收錄良友電臺節目、好牧人經文解析、靈修和神學講座，亦提供中英文聖經文字及音訊。[官方下載頁](https://lysh.azureedge.net/lysh/share/share.html)列出 Android、iOS、Windows 和 macOS 的安裝入口。iOS 連結指向美國區 App Store，商店可用性視 Apple 帳號地區而定。'),
  ('pengyou-lingting', 'en', 'Pengyou Lingting (朋友聆听)', 'A Chinese-language listening app with Radio Liangyou programs, audio Bibles, devotionals, and sermons.', 'Pengyou Lingting offers Radio Liangyou programs, Bible teaching from Haomuren, devotionals, and theology talks. It also includes Bible text and audio in Chinese and English. The [official download page](https://lysh.azureedge.net/lysh/share/share.html) lists installers for Android, iOS, Windows, and macOS. The iOS link opens the U.S. App Store, and availability depends on your Apple account region.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description
FROM copy WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO NOTHING;
