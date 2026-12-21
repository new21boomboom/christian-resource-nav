INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, google_play_url, app_store_url, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 142) THEN NULL ELSE 142 END,
  'bbn-radio', 'BBN 圣经广播网', 'Bible Broadcasting Network', 'https://bbn1.bbnradio.org/schinese/', '免费收听中文基督教广播，提供圣经教导、灵修、诗歌和节目重播。', '圣经广播网（BBN）是由听众支持的基督教广播事工。中文网站提供[广播直播](https://bbn1.bbnradio.org/schinese/%E7%8E%B0%E5%9C%A8%E6%94%B6%E5%90%AC/)和节目重播，内容包括圣经教导、灵修、圣乐和儿童节目。也可以通过官方 App 收听直播及点播节目，或前往[英文站](https://bbn1.bbnradio.org/english/)。事工的信仰背景可参阅[信仰告白](https://bbn1.bbnradio.org/schinese/%E5%85%B3%E4%BA%8E%E5%9C%A3%E7%BB%8F%E5%B9%BF%E6%92%AD%E7%BD%91/%E4%BF%A1%E4%BB%B0%E5%91%8A%E7%99%BD/)。', '/site-logos/bbn-radio.png', '/site-images/bbn-radio.webp', 'https://play.google.com/store/apps/details?id=org.bbnradio.player.english', 'https://apps.apple.com/us/app/bbn-christian-radio/id368775130',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-07 09:58:24', '2026-12-07 09:58:24'
FROM categories c WHERE c.id = 6
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_extra_categories (site_id, category_id)
SELECT sites.id, categories.id FROM sites CROSS JOIN categories
WHERE sites.slug = 'bbn-radio' AND categories.id = 5;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'bbn-radio' AND tags.id IN (1, 3, 5, 8, 12, 14, 17, 20);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', 'BBN 聖經廣播網', '免費收聽中文基督教廣播，提供聖經教導、靈修、詩歌和節目重播。', '聖經廣播網（BBN）是由聽眾支持的基督教廣播事工。中文網站提供[廣播直播](https://bbn1.bbnradio.org/schinese/%E7%8E%B0%E5%9C%A8%E6%94%B6%E5%90%AC/)和節目重播，內容包括聖經教導、靈修、聖樂和兒童節目。也可以透過官方 App 收聽直播及點播節目，或前往[英文站](https://bbn1.bbnradio.org/english/)。事工的信仰背景可參閱[信仰告白](https://bbn1.bbnradio.org/schinese/%E5%85%B3%E4%BA%8E%E5%9C%A3%E7%BB%8F%E5%B9%BF%E6%92%AD%E7%BD%91/%E4%BF%A1%E4%BB%B0%E5%91%8A%E7%99%BD/)。'),
  ('en', 'BBN Bible Broadcasting Network', 'Free Christian radio in Chinese, with Bible teaching, devotionals, sacred music, and program replays.', 'Bible Broadcasting Network (BBN) is a listener-supported Christian radio ministry. Its Chinese site offers [live radio](https://bbn1.bbnradio.org/schinese/%E7%8E%B0%E5%9C%A8%E6%94%B6%E5%90%AC/) and program replays, including Bible teaching, devotionals, sacred music, and children’s programs. Listen live or on demand through the official app, or visit the [English website](https://bbn1.bbnradio.org/english/). BBN outlines its beliefs in its [doctrinal statement](https://bbn1.bbnradio.org/schinese/%E5%85%B3%E4%BA%8E%E5%9C%A3%E7%BB%8F%E5%B9%BF%E6%92%AD%E7%BD%91/%E4%BF%A1%E4%BB%B0%E5%91%8A%E7%99%BD/).')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'bbn-radio', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'bbn-radio')
ON CONFLICT (slug, locale) DO NOTHING;
