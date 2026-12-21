-- Add two Chinese hymn and sheet music resources.

INSERT INTO sites (id, slug, name_zh, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 155, 'meige', '美歌网', 'http://www.jdjgq.com/', '华语赞美诗歌试听网站，可按专辑、歌手和诗歌分类浏览。', '美歌网汇集华语敬拜歌曲和圣诗，可按歌手或诗集浏览，也可在[专辑页](http://www.jdjgq.com/album/)找歌试听。网站说明，音乐来自网络搜集和用户上传。配图取自站内的[《佳美合唱专辑》](http://www.jdjgq.com/album/2000.htm)。', '/site-logos/meige.png', '/site-images/meige-cover.webp', c.id, 12, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'meige' AND tags.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'meige', 'zh-Hant', '美歌網', '華語讚美詩歌試聽網站，可按專輯、歌手和詩歌分類瀏覽。', '美歌網彙集華語敬拜歌曲和聖詩，可按歌手或詩集瀏覽，也可在[專輯頁](http://www.jdjgq.com/album/)找歌試聽。網站說明，音樂來自網路蒐集和使用者上傳。配圖取自站內的[《佳美合唱專輯》](http://www.jdjgq.com/album/2000.htm)。' FROM sites WHERE slug = 'meige'
UNION ALL
SELECT 'meige', 'en', 'Meige Hymns', 'A Chinese-language site for listening to hymns and worship music by album, artist, or collection.', 'Browse Chinese hymns and worship songs by artist or collection, or listen from the [album directory](http://www.jdjgq.com/album/). The site says it collects music from the web and user uploads. The illustration is from the [Jiamei Choir album](http://www.jdjgq.com/album/2000.htm).' FROM sites WHERE slug = 'meige'
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 156, 'godgepu', '基督教歌谱大全', 'http://www.godgepu.cn/', '华语赞美诗歌乐谱库，可查找简谱、五线谱、和弦谱与歌词。', '基督教歌谱大全整理华语圣诗和敬拜歌曲的乐谱，可按歌名搜索，也可按诗集或作者浏览。网站设有用户投稿入口，曲目页提供不同形式的乐谱。配图取自站内的[《当圣诞的钟声响起》](http://www.godgepu.cn/geren/67041.html)。', '/site-logos/godgepu.png', '/site-images/godgepu-cover.webp', c.id, 13, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'godgepu' AND tags.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'godgepu', 'zh-Hant', '基督教歌譜大全', '華語讚美詩歌樂譜庫，可查找簡譜、五線譜、和弦譜與歌詞。', '基督教歌譜大全整理華語聖詩和敬拜歌曲的樂譜，可按歌名搜尋，也可按詩集或作者瀏覽。網站設有使用者投稿入口，曲目頁提供不同形式的樂譜。配圖取自站內的[《當聖誕的鐘聲響起》](http://www.godgepu.cn/geren/67041.html)。' FROM sites WHERE slug = 'godgepu'
UNION ALL
SELECT 'godgepu', 'en', 'GodGepu Christian Sheet Music', 'A Chinese-language worship music library with numbered notation, staff notation, chord charts, and lyrics.', 'Search for hymns by title or browse by hymnal or songwriter. The site accepts user submissions and offers scores in several formats. The illustration is from [When the Christmas Bells Ring](http://www.godgepu.cn/geren/67041.html).' FROM sites WHERE slug = 'godgepu'
ON CONFLICT (slug, locale) DO NOTHING;
