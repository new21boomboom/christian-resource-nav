INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, created_at, updated_at, position)
SELECT 299, 'godyabo', '雅博网', NULL, 'http://www.godyabo.cn/', NULL, '查找中文系列讲章和节期讲章，阅读灵修文章、信仰见证和教牧资料。', '雅博网是中文基督教福音网站，刊登系列释经讲章、灵修短文、信仰见证和家庭生活文章。准备节期聚会时，可从圣诞节、新年等专题查找讲章、朗诵稿和短剧，也可浏览歌谱和课件。', '/site-logos/godyabo-9f2d3d11bb2b.webp', '/site-images/godyabo-e600577bcfed.webp', '["/site-images/godyabo-e600577bcfed.webp"]', '["/site-images/godyabo-e600577bcfed.webp"]', NULL, NULL, 6, '2026-12-28 09:39:00', '2026-12-28 09:39:00',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'godyabo' AND t.id IN (1, 12);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('godyabo', 'zh-Hant', '雅博網', '查找中文系列講章和節期講章，閱讀靈修文章、信仰見證和教牧資料。', '雅博網是中文基督教福音網站，刊登系列釋經講章、靈修短文、信仰見證和家庭生活文章。準備節期聚會時，可從聖誕節、新年等專題查找講章、朗誦稿和短劇，也可瀏覽歌譜和課件。'),
  ('godyabo', 'en', 'Yabo (雅博网)', 'Chinese sermon series, seasonal messages, devotionals, personal testimonies and pastoral resources.', 'Yabo publishes Chinese Bible exposition series, devotional readings, testimonies and articles on family life. Its Christmas and New Year collections include sermons, readings and short plays for church gatherings. The site also offers sheet music and teaching materials.')
ON CONFLICT (slug, locale) DO NOTHING;
