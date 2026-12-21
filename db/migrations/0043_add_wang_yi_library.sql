INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 141) THEN NULL ELSE 141 END,
  'wang-yi-library', '王怡文库', 'Wang Yi Library', 'https://wangyilibrary.com/zh', '收录王怡牧师的讲道、文章、牧函与著作的线上文库。', '王怡文库整理并保存王怡牧师的讲道、文章、牧函、讲座与其他著作。可在中文站浏览讲道和神学教导，也可访问[英文站](https://wangyilibrary.com/en)查阅英文内容。收录范围和网站背景可参阅[关于网站](https://wangyilibrary.com/zh/about/aboutwyrl)。', '/site-logos/wang-yi-library.png', '/site-images/wang-yi-library.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-07 08:37:16', '2026-12-07 08:37:16'
FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'wang-yi-library' AND tags.id IN (1, 3, 12);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '王怡文庫', '收錄王怡牧師的講道、文章、牧函與著作的線上文庫。', '王怡文庫整理並保存王怡牧師的講道、文章、牧函、講座與其他著作。可在中文站瀏覽講道和神學教導，也可前往[英文站](https://wangyilibrary.com/en)查閱英文內容。收錄範圍和網站背景可參閱[關於網站](https://wangyilibrary.com/zh/about/aboutwyrl)。'),
  ('en', 'Wang Yi Library', 'An online archive of Pastor Wang Yi’s sermons, articles, pastoral letters, and books.', 'The Wang Yi Library preserves Pastor Wang Yi’s sermons, articles, pastoral letters, lectures, and other writings. Browse sermons and theological teaching on the Chinese site, or visit the [English site](https://wangyilibrary.com/en) for English-language material. The [about page](https://wangyilibrary.com/zh/about/aboutwyrl) describes the scope of the collection.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'wang-yi-library', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'wang-yi-library')
ON CONFLICT (slug, locale) DO NOTHING;
