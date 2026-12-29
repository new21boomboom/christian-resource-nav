INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 321, 'ifstm','国际短宣使团','IFSTM','https://ifstms.org/','https://eresource.ifstms.org/english/','查找各地短宣中心、宣教训练课程和多语种福音材料。','国际短宣使团（国宣）联络各地华人短宣中心，提供布道和宣教训练。想参加短宣，可从官网查看各地中心和课程。准备小组分享时，可到[电子资源中心](https://eresource.ifstms.org/)按主题、讲员或语言查找文章、音频和视频，使用前请留意版权指引。','/site-logos/ifstm-8542e53d3a78.webp','/site-images/ifstm-0353a86f07ae.webp','["/site-images/ifstm-0353a86f07ae.webp"]','["/site-images/ifstm-en-89b13626ff19.webp"]', 3, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'ifstm' AND t.id IN (1, 3, 11, 12, 17, 24);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('ifstm', 'zh-Hant', '國際短宣使團', '查找各地短宣中心、宣教訓練課程和多語種福音材料。', '國際短宣使團（國宣）聯絡各地華人短宣中心，提供佈道和宣教訓練。想參加短宣，可從官網查看各地中心和課程。準備小組分享時，可到[電子資源中心](https://eresource.ifstms.org/)按主題、講員或語言查找文章、音頻和影片，使用前請留意版權指引。'),
  ('ifstm', 'en', 'International Fellowship of Christian Short Term Missions', 'Explore IFSTM’s short-term missions network, training programs and multilingual outreach materials.', 'The English link opens IFSTM’s collection of talks and outreach videos in English or with English interpretation or subtitles. Visit the [main website in Chinese](https://ifstms.org/) for regional centers and training programs. Check the [copyright guidelines](https://eresource.ifstms.org/eng/) before sharing materials.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
