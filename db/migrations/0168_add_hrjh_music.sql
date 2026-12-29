INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 320, 'hrjh-music','聆听 · 灵听',NULL,'https://m.hrjh.org/',NULL,'按风格找赞美诗、伴奏和儿童诗歌，也可收听讲道、有声书和圣经故事。','想找传统圣诗、现代敬拜或纯音乐伴奏，可以从[音频分类](https://m.hrjh.org/genres)开始。给孩子选节目时，可在[播放列表](https://m.hrjh.org/playlists)中找到《小羊圣经故事》和《开心唱首歌》。网站也按[专辑](https://m.hrjh.org/albums)整理了讲道和读书节目。','/site-logos/hrjh-music-8e8407a20786.webp','/site-images/hrjh-music-231e4c8deb73.webp','["/site-images/hrjh-music-231e4c8deb73.webp"]','["/site-images/hrjh-music-231e4c8deb73.webp"]', 7, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 7), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 7 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'hrjh-music' AND t.id IN (1, 12);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('hrjh-music', 'zh-Hant', '聆聽 · 靈聽', '按風格找讚美詩、伴奏和兒童詩歌，也可收聽講道、有聲書和聖經故事。', '想找傳統聖詩、現代敬拜或純音樂伴奏，可以從[音頻分類](https://m.hrjh.org/genres)開始。給孩子選節目時，可在[播放清單](https://m.hrjh.org/playlists)中找到《小羊聖經故事》和《開心唱首歌》。網站也按[專輯](https://m.hrjh.org/albums)整理了講道和讀書節目。'),
  ('hrjh-music', 'en', 'Lingting · Christian Audio', 'Browse Chinese worship music, backing tracks, Bible stories, sermons and audiobooks.', 'Explore [genres](https://m.hrjh.org/genres) for traditional hymns, contemporary worship and instrumental tracks. Families can browse [playlists](https://m.hrjh.org/playlists) for children’s Bible stories and sing-alongs. The [album library](https://m.hrjh.org/albums) also includes sermon series and book discussions. The site is in Chinese.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
