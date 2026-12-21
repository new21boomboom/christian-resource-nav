-- Add the PraiseCharts worship music catalog.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 157, 'praisecharts', 'PraiseCharts 敬拜乐谱', 'PraiseCharts', 'https://www.praisecharts.com/', '英文敬拜音乐平台，提供和弦谱、主旋律谱、乐团配器与多轨伴奏。', 'PraiseCharts 是由 Ryan Dahl 创立的加拿大敬拜音乐出版平台，面向教会敬拜团队、诗班和乐手。可按曲目查找[和弦谱](https://www.praisecharts.com/products/chord-charts)、[主旋律谱](https://www.praisecharts.com/products/lead-sheets)、[乐团配器](https://www.praisecharts.com/products/orchestrations)及[多轨伴奏](https://www.praisecharts.com/products/multi-tracks)。乐谱及音轨可按需购买。', '/site-logos/praisecharts.png', '/site-images/praisecharts-cover.webp', c.id, 14, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'praisecharts' AND tags.id IN (3, 8, 12, 16, 22);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'praisecharts', 'zh-Hant', 'PraiseCharts 敬拜樂譜', '英文敬拜音樂平台，提供和弦譜、主旋律譜、樂團配器與多軌伴奏。', 'PraiseCharts 是由 Ryan Dahl 創立的加拿大敬拜音樂出版平台，面向教會敬拜團隊、詩班和樂手。可按曲目查找[和弦譜](https://www.praisecharts.com/products/chord-charts)、[主旋律譜](https://www.praisecharts.com/products/lead-sheets)、[樂團配器](https://www.praisecharts.com/products/orchestrations)及[多軌伴奏](https://www.praisecharts.com/products/multi-tracks)。樂譜及音軌可按需購買。' FROM sites WHERE slug = 'praisecharts'
UNION ALL
SELECT 'praisecharts', 'en', 'PraiseCharts', 'Worship sheet music, chord charts, orchestrations, and multitracks for church music teams.', 'Founded by Ryan Dahl, this Canadian worship music publisher serves church worship teams, choirs, and musicians. Search for a song to find [chord charts](https://www.praisecharts.com/products/chord-charts), [lead sheets](https://www.praisecharts.com/products/lead-sheets), [orchestrations](https://www.praisecharts.com/products/orchestrations), and [multitracks](https://www.praisecharts.com/products/multi-tracks) available for purchase.' FROM sites WHERE slug = 'praisecharts'
ON CONFLICT (slug, locale) DO NOTHING;
