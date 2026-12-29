INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id,
  mainland_access_manual, mainland_access_status, availability_status, availability_checked_at, position)
SELECT 301, 'bible-chat', 'Bible Chat 圣经问答', 'Bible Chat', 'https://thebiblechat.com/', 'https://thebiblechat.com/',
  'AI 圣经问答、听经和每日灵修。App 在中国大陆无法直连。',
  'Bible Chat App 在中国大陆无法直连。读经时遇到不明白的经节，可以输入问题，查看 AI 回答中引用的经文，再翻回圣经核对上下文。也可以收听有声圣经，或跟着每日计划读经、默想和祷告。部分功能需要付费订阅。',
  '/site-logos/bible-chat-562cbda95301.webp', '/site-images/bible-chat-f2094e9994e5.webp', '["/site-images/bible-chat-f2094e9994e5.webp"]', '["/site-images/bible-chat-15e1dcfb521a.webp"]',
  'https://play.google.com/store/apps/details?id=com.basmo.BibleChat', 'https://apps.apple.com/app/id6448849666', 5,
  1, 'INACCESSIBLE', 'BLOCKED', CURRENT_TIMESTAMP,
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 5), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 5 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'bible-chat' AND c.id = 1 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'bible-chat' AND t.id IN (1, 3, 5, 11, 14, 16, 21);

INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, t.* FROM sites AS s CROSS JOIN (
  SELECT 'zh-Hant', 'Bible Chat 聖經問答', 'AI 聖經問答、聽經和每日靈修。App 在中國大陸無法直連。',
    'Bible Chat App 在中國大陸無法直連。讀經時遇到不明白的經節，可以輸入問題，查看 AI 回答中引用的經文，再翻回聖經核對上下文。也可以收聽有聲聖經，或跟著每日計畫讀經、默想和禱告。部分功能需要付費訂閱。'
  UNION ALL
  SELECT 'en', 'Bible Chat', 'AI Bible Q&A, audio Scripture and daily devotionals. The app cannot be accessed directly in mainland China.',
    'The Bible Chat app cannot be accessed directly in mainland China. Ask a question about a passage, then read the verses cited in the AI response in context. You can also listen to the Bible or follow a daily plan with Scripture, reflection and prayer. Some features require a paid subscription.'
) AS t WHERE s.slug = 'bible-chat'
ON CONFLICT (slug, locale) DO NOTHING;
