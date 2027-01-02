INSERT INTO sites (slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, position)
SELECT 'markham-chinese-baptist-church', '加拿大麦城华人浸信会', 'Markham Chinese Baptist Church',
  'https://mcbc.com/man/', 'https://mcbc.com/en/',
  '重温国语讲道，查看万锦市国语、粤语和英语主日崇拜安排。',
  '麦城华人浸信会位于加拿大安大略省万锦市（Markham）。想听往期信息，可直接进入[国语讲道](https://mcbc.com/man/sermons/)。准备参加聚会，可在国语堂首页查看主日学、儿童和青少年聚会安排，或前往[粤语堂](https://mcbc.com/can/)和[英语堂](https://mcbc.com/en/)。[关于我们](https://mcbc.com/man/about/)介绍了教会历史和信仰宣言。',
  '/site-logos/markham-chinese-baptist-church-de508e58a7c3.webp', '/site-images/markham-chinese-baptist-church-0292465f58a6.webp',
  '["/site-images/markham-chinese-baptist-church-0292465f58a6.webp"]', '["/site-images/markham-chinese-baptist-church-en-97cd001639e5.webp"]',
  c.id, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = c.id), -1) + 1
FROM categories c WHERE c.name = '教会与机构' AND c.enabled = 1
  AND NOT EXISTS (SELECT 1 FROM sites WHERE url LIKE '%://mcbc.com/%' OR url LIKE '%://www.mcbc.com/%')
ON CONFLICT(slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s JOIN tags t ON t.id IN (1, 3, 5, 8, 12, 16, 20)
WHERE s.slug = 'markham-chinese-baptist-church' AND s.url = 'https://mcbc.com/man/' AND t.enabled = 1;

INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'zh-Hant', '加拿大麥城華人浸信會', '重溫國語講道，查看萬錦市國語、粵語和英語主日崇拜安排。',
  '麥城華人浸信會位於加拿大安大略省萬錦市（Markham）。想聽往期信息，可直接進入[國語講道](https://mcbc.com/man/sermons/)。準備參加聚會，可在國語堂首頁查看主日學、兒童和青少年聚會安排，或前往[粵語堂](https://mcbc.com/can/)和[英語堂](https://mcbc.com/en/)。[關於我們](https://mcbc.com/man/about/)介紹了教會歷史和信仰宣言。'
FROM sites WHERE slug = 'markham-chinese-baptist-church' AND url = 'https://mcbc.com/man/';

INSERT OR IGNORE INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, 'en', 'Markham Chinese Baptist Church', 'Find Sunday services in Markham, Ontario, and listen to past Mandarin sermons.',
  'Markham Chinese Baptist Church offers worship in English, Mandarin and Cantonese. The English homepage links to services for adults, youth and children. Visit the [Mandarin sermon archive](https://mcbc.com/man/sermons/) for past messages or the [Cantonese congregation](https://mcbc.com/can/) for worship and group information.'
FROM sites WHERE slug = 'markham-chinese-baptist-church' AND url = 'https://mcbc.com/man/';
