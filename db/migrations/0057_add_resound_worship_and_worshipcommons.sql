-- Add Resound Worship and WorshipCommons to the worship music category.

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 158, 'resound-worship', 'Resound Worship 英国敬拜诗歌', 'Resound Worship', 'https://www.resoundworship.org/', '英国原创敬拜诗歌，提供免费主旋律谱与和弦谱，部分合唱谱和伴奏收费。', 'Resound Worship 是英国敬拜歌曲创作团体，为教会会众和敬拜团队创作英文诗歌。歌曲页提供免费主旋律谱和和弦谱，部分钢琴谱、合唱编曲和伴奏音轨可另行购买。配图为[《Doxecology》](https://www.resoundworship.org/projects/doxecology)项目封面。', '/site-logos/resound-worship.png', '/site-images/resound-worship-cover.webp', c.id, 15, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'resound-worship' AND tags.id IN (3, 9, 12, 17, 21);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'resound-worship', 'zh-Hant', 'Resound Worship 英國敬拜詩歌', '英國原創敬拜詩歌，提供免費主旋律譜與和弦譜，部分合唱譜和伴奏收費。', 'Resound Worship 是英國敬拜歌曲創作團體，為教會會眾和敬拜團隊創作英文詩歌。歌曲頁提供免費主旋律譜和和弦譜，部分鋼琴譜、合唱編曲和伴奏音軌可另行購買。配圖為[《Doxecology》](https://www.resoundworship.org/projects/doxecology)計畫封面。' FROM sites WHERE slug = 'resound-worship'
UNION ALL
SELECT 'resound-worship', 'en', 'Resound Worship', 'Original British worship songs with free lead sheets and chord charts.', 'This British songwriting collective writes worship songs for congregations. Song pages offer free lead sheets and chord charts, with selected piano and choir arrangements and backing tracks for purchase. The illustration is from the [Doxecology project](https://www.resoundworship.org/projects/doxecology).' FROM sites WHERE slug = 'resound-worship'
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 159, 'worshipcommons', 'WorshipCommons 免费敬拜曲库', 'WorshipCommons', 'https://worshipcommons.org/', '免费的英文敬拜曲库，提供歌词、可换调和弦谱及投影资料。', 'ChurchApps 的 WorshipCommons 收录公版圣诗与作者授权分享的敬拜歌曲，可查看歌词、给和弦谱换调并导出投影资料，部分曲目提供音频。各首歌适用的条件可能不同，使用前可查看曲目页和[许可说明](https://support.churchapps.org/docs/worship-commons/licenses-and-rights/)。', '/site-logos/worshipcommons.png', '/site-images/worshipcommons-cover.webp', c.id, 16, '2026-12-10 00:00:00', '2026-12-10 00:00:00' FROM categories c WHERE c.id = 7
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags WHERE sites.slug = 'worshipcommons' AND tags.id IN (3, 12, 13, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'worshipcommons', 'zh-Hant', 'WorshipCommons 免費敬拜曲庫', '免費的英文敬拜曲庫，提供歌詞、可換調和弦譜及投影資料。', 'ChurchApps 的 WorshipCommons 收錄公版聖詩與作者授權分享的敬拜歌曲，可查看歌詞、為和弦譜換調並匯出投影資料，部分曲目提供音訊。各首歌適用的條件可能不同，使用前可查看曲目頁和[授權說明](https://support.churchapps.org/docs/worship-commons/licenses-and-rights/)。' FROM sites WHERE slug = 'worshipcommons'
UNION ALL
SELECT 'worshipcommons', 'en', 'WorshipCommons', 'A free worship song library with lyrics, transposable chord charts, and slides.', 'ChurchApps'' WorshipCommons features public-domain hymns and writer-shared worship songs. View lyrics, transpose chord charts, export slides, and listen to audio when available. Check each song page and the [licensing guide](https://support.churchapps.org/docs/worship-commons/licenses-and-rights/) for its terms.' FROM sites WHERE slug = 'worshipcommons'
ON CONFLICT (slug, locale) DO NOTHING;
