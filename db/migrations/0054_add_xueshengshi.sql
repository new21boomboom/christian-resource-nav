-- Add the Chinese four-part hymn practice site.
INSERT INTO sites (id, slug, name_zh, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 154, 'xueshengshi', '学圣诗', 'https://www.xueshengshi.com/', '华语四声部圣诗练唱网站，提供分声部示范、伴奏、五线谱和简谱。', '「学圣诗」由几位基督徒录制四声部合唱与各单声部的演唱，方便教会诗班和个人跟唱练习。可从[圣诗目录](https://www.xueshengshi.com/?cat=1)选歌，查阅四声部五线谱、简谱及部分圣诗的背景和灵修资料。配图取自站内的[《亲近，更亲近》](https://www.xueshengshi.com/?p=20187)乐谱。', '/site-logos/xueshengshi.png', '/site-images/xueshengshi-cover.webp', c.id, 11, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'xueshengshi' AND tags.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'xueshengshi', 'zh-Hant', '學聖詩', '華語四聲部聖詩練唱網站，提供分聲部示範、伴奏、五線譜和簡譜。', '「學聖詩」由幾位基督徒錄製四聲部合唱與各單聲部的演唱，方便教會詩班和個人跟唱練習。可從[聖詩目錄](https://www.xueshengshi.com/?cat=1)選歌，查閱四聲部五線譜、簡譜及部分聖詩的背景和靈修資料。配圖取自站內的[《親近，更親近》](https://www.xueshengshi.com/?p=20187)樂譜。' FROM sites WHERE slug = 'xueshengshi'
UNION ALL
SELECT 'xueshengshi', 'en', 'Xue Sheng Shi', 'A Chinese-language hymn practice site with four-part recordings, accompaniment, and sheet music.', 'Christian volunteers recorded hymns in four-part harmony and as individual vocal parts for choir and personal practice. Browse the [hymn index](https://www.xueshengshi.com/?cat=1) for staff notation, numbered notation, and background or devotional notes on selected hymns. The illustration is an excerpt from [Nearer, Still Nearer](https://www.xueshengshi.com/?p=20187).' FROM sites WHERE slug = 'xueshengshi'
ON CONFLICT (slug, locale) DO NOTHING;
