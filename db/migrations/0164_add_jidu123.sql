INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, featured, position)
SELECT 305, 'jidu123', '基督教导航', NULL, 'https://www.jidu123.cn/', NULL,
  '按主题查找基督教网站，可查看站点介绍，把常用网址收藏在浏览器里。',
  '基督教导航是灵动网址导航旗下的公益网址目录，按资讯、圣经资料、影音、教会、神学院和培训辅导等主题整理网站。想先了解一个网站，可以打开「百科模式」再点击站名。选择「我要收藏」，可在当前浏览器保存最多 20 个常用网址。另有[基督教音乐专区](https://www.jidu123.cn/music/)。目录中的网站来自不同信仰背景，选用资料时请留意各站的信仰声明和内容来源。',
  '/site-logos/jidu123-61847fc6baa6.webp', '/site-images/jidu123-918dbc40f0c1.webp',
  '["/site-images/jidu123-918dbc40f0c1.webp"]', '["/site-images/jidu123-918dbc40f0c1.webp"]',
  NULL, NULL, 6, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'jidu123' AND t.id IN (1, 12, 20);

WITH translations(locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '基督教導航', '按主題尋找基督教網站，可查看網站介紹，把常用網址收藏在瀏覽器裡。',
   '基督教導航是靈動網址導航旗下的公益網址目錄，按資訊、聖經資料、影音、教會、神學院和培訓輔導等主題整理網站。想先了解一個網站，可以開啟「百科模式」再點選站名。選擇「我要收藏」，可在目前的瀏覽器儲存最多 20 個常用網址。另有[基督教音樂專區](https://www.jidu123.cn/music/)。目錄中的網站來自不同信仰背景，選用資料時請留意各站的信仰聲明和內容來源。'),
  ('en', 'Jidu123 Christian Directory', 'Browse Christian websites by topic, read site profiles and save favorite links in your browser. The interface is in Chinese.',
   'Jidu123 is a free Chinese-language directory affiliated with Lingdong Web Directory. It groups links to Bible resources, news, media, churches, seminaries and counseling services. Turn on 百科模式 to read a site profile before visiting, or select 我要收藏 to save up to 20 links in your current browser. There is also a [Christian music section](https://www.jidu123.cn/music/). The sites represent different faith traditions, so check their statements of faith and sources when choosing materials.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, t.* FROM sites s CROSS JOIN translations t WHERE s.slug = 'jidu123'
ON CONFLICT (slug, locale) DO NOTHING;
