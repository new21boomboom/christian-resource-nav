-- Add CCPHL and ICEJ Taiwan.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 278, 'chinese-christians-for-peace-holy-land', '华人基督徒圣地和平网络', 'Chinese Christians for Peace in the Holy Land', 'https://ccphl.net/', NULL, '从基督信仰角度报道和讨论圣地议题的繁体中文网站。', '网站发布以色列与巴勒斯坦相关的新闻、教会声明、神学文章和影音资料，也提供活动信息及电子通讯。[关于本网上有中英文简介](https://ccphl.net/about/)，主体内容为繁体中文。', '/site-logos/chinese-christians-for-peace-holy-land-d5c0cc614ac2.webp', '/site-images/chinese-christians-for-peace-holy-land-82da4bccf83a.webp', '["/site-images/chinese-christians-for-peace-holy-land-82da4bccf83a.webp"]', '["/site-images/chinese-christians-for-peace-holy-land-en-ec007dd04105.webp"]', 6, '2026-12-23 15:59:54', '2026-12-23 15:59:54',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 6), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 6 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'chinese-christians-for-peace-holy-land' AND t.id IN (1, 12, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('chinese-christians-for-peace-holy-land', 'zh-Hant', '華人基督徒聖地和平網絡', '從基督信仰角度報導和討論聖地議題的繁體中文網站。', '網站發布以色列與巴勒斯坦相關的新聞、教會聲明、神學文章和影音資料，也提供活動資訊及電子通訊。[關於本網有中英文簡介](https://ccphl.net/about/)，主要內容為繁體中文。'),
  ('chinese-christians-for-peace-holy-land', 'en', 'Chinese Christians for Peace in the Holy Land', 'A Traditional Chinese site covering Holy Land news, theology, and peacemaking from a Christian perspective.', 'Browse news, church statements, theological articles, videos, and event information about Israel and Palestine. The [bilingual About page](https://ccphl.net/about/) explains the project in English; most other content is in Traditional Chinese.')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 279, 'icej-taiwan', '台湾耶路撒冷国际基督徒协会（ICEJ）', 'International Christian Embassy Jerusalem · Taiwan (ICEJ)', 'https://icej.org.tw/', 'https://www.icej.org/our-work/', 'ICEJ 台湾分部，提供慈惠事工、代祷消息及住棚节活动资讯。', '耶路撒冷国际基督徒使馆（ICEJ）的台湾分部。官网提供繁体中文电子报、影音资料、慈惠事工与住棚节活动消息。也可查看[国际总部的英文事工介绍](https://www.icej.org/our-work/)。', '/site-logos/icej-taiwan-cffbc82c0ab4.webp', '/site-images/icej-taiwan-82cf609a6a8c.webp', '["/site-images/icej-taiwan-82cf609a6a8c.webp"]', '["/site-images/icej-taiwan-en-add471acb6d5.webp"]', 3, '2026-12-23 15:59:54', '2026-12-23 15:59:54',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 3), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 3 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'icej-taiwan' AND t.id IN (1, 3, 7, 12, 16, 17);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('icej-taiwan', 'zh-Hant', '台灣耶路撒冷國際基督徒協會（ICEJ）', 'ICEJ 台灣分部，提供慈惠事工、代禱消息及住棚節活動資訊。', '耶路撒冷國際基督徒使館（ICEJ）的台灣分部。官網提供繁體中文電子報、影音資料、慈惠事工與住棚節活動消息。也可查看[國際總部的英文事工介紹](https://www.icej.org/our-work/)。'),
  ('icej-taiwan', 'en', 'International Christian Embassy Jerusalem · Taiwan (ICEJ)', 'The Taiwan branch of ICEJ, with Chinese ministry updates, prayer resources, and Feast of Tabernacles information.', 'The Taiwan branch website provides a Traditional Chinese newsletter, media, and information about charitable projects and events. The [English ministry overview](https://www.icej.org/our-work/) is published by the international headquarters, not the Taiwan branch.')
ON CONFLICT (slug, locale) DO NOTHING;
