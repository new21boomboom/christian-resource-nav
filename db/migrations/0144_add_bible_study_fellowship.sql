-- Add Bible Study Fellowship and its localized official course screenshots.

INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description, logo_path, image_path, image_paths, image_paths_en, category_id, created_at, updated_at, position)
SELECT 280, 'bible-study-fellowship', '研读圣经团契（BSF）', 'Bible Study Fellowship', 'https://www.bsfinternational.org/zh-hans/', 'https://www.bsfinternational.org/', '免费的跨宗派研经课程，提供逐节查经、小组讨论与自学资源。', '研读圣经团契（BSF）提供免费的系统研经课程，可查找实体或线上小组，也可使用 WordGo 自定进度研读。另有[繁体中文官网](https://www.bsfinternational.org/zh-hant/)和[官方信仰声明](https://www.bsfinternational.org/about-us/statement-of-faith/)。', '/site-logos/bible-study-fellowship-63dff5132df5.webp', '/site-images/bible-study-fellowship-8eb6b99dd6b2.webp', '["/site-images/bible-study-fellowship-8eb6b99dd6b2.webp"]', '["/site-images/bible-study-fellowship-en-0d5a8871fbdc.webp"]', 1, '2026-12-24 14:56:21', '2026-12-24 14:56:21',
  COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT s.id, c.id FROM sites AS s CROSS JOIN categories AS c
WHERE s.slug = 'bible-study-fellowship' AND c.id = 2 AND c.enabled = 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites AS s CROSS JOIN tags AS t
WHERE s.slug = 'bible-study-fellowship' AND t.id IN (1, 3, 11, 12, 16, 17, 20);

INSERT INTO site_translations (slug, locale, display_name, short_description, description) VALUES
  ('bible-study-fellowship', 'zh-Hant', '研讀聖經團契（BSF）', '免費的跨宗派研經課程，提供逐節查經、小組討論與自學資源。', '研讀聖經團契（BSF）提供免費的系統研經課程，可查找實體或線上小組，也可使用 WordGo 按自己的步調研讀。另有[繁體中文官網](https://www.bsfinternational.org/zh-hant/)和[官方信仰聲明](https://www.bsfinternational.org/about-us/statement-of-faith/)。'),
  ('bible-study-fellowship', 'en', 'Bible Study Fellowship (BSF)', 'Free interdenominational Bible studies, group discussions, and self-paced resources.', 'Explore Scripture verse by verse with Bible Study Fellowship. Find an in-person or online group, or study at your own pace with WordGo. BSF also publishes [Chinese resources](https://www.bsfinternational.org/zh-hans/) and its [Statement of Faith](https://www.bsfinternational.org/about-us/statement-of-faith/).')
ON CONFLICT (slug, locale) DO NOTHING;
