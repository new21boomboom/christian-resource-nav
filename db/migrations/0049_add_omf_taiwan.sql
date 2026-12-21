INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 146) THEN NULL ELSE 146 END,
  'omf-taiwan', '中华基督教内地会', 'OMF Taiwan', 'https://omf.org/tw/', '海外基督使团在台湾的中文官网，可查阅东亚宣教、事工资讯与刊物。', '中华基督教内地会是海外基督使团（OMF International）在台湾的事工。官网以繁体中文介绍东亚各地的宣教事工，提供宣教故事、祷告资讯及会刊。可参阅[机构介绍与信仰声明](https://omf.org/tw/about-us/)，也可访问[国际英文站](https://omf.org/)。', '/api/uploads/omf-taiwan-logo.png', '/api/uploads/omf-taiwan-cover.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-08 14:12:19', '2026-12-08 14:12:19'
FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'omf-taiwan' AND tags.id IN (1, 3, 7, 12, 17);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '中華基督教內地會', '海外基督使團在台灣的中文官網，可查閱東亞宣教、事工資訊與刊物。', '中華基督教內地會是海外基督使團（OMF International）在台灣的事工。官網以繁體中文介紹東亞各地的宣教事工，提供宣教故事、禱告資訊及會刊。可參閱[機構介紹與信仰聲明](https://omf.org/tw/about-us/)，也可前往[國際英文站](https://omf.org/)。'),
  ('en', 'OMF Taiwan', 'OMF’s Taiwan website shares East Asian mission updates, prayer resources, and publications in Traditional Chinese.', 'OMF Taiwan is the Taiwan ministry of OMF International. Its website introduces mission work across East Asia and offers mission stories, prayer updates, and publications in Traditional Chinese. See its [about page and statement of faith](https://omf.org/tw/about-us/) or visit the [international English website](https://omf.org/).')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'omf-taiwan', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'omf-taiwan')
ON CONFLICT (slug, locale) DO NOTHING;
