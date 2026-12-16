-- Use larger official app icons and redraw the low-resolution book favicon.
WITH icons(slug, url, previous_path, logo_path) AS (VALUES
  ('youversion-bible', 'https://www.bible.com/zh-CN', '/site-logos/youversion-bible-37e2d8e5de5d.webp', '/site-logos/youversion-bible-ac93141bf523.webp'),
  ('wedevote-bible', 'https://wd.bible/', '/site-logos/wedevote-bible-2356d40c5cb7.webp', '/site-logos/wedevote-bible-3e34faf380aa.webp'),
  ('chinese-christian-bible-study', 'https://www.ccbiblestudy.org/index-S.htm', '/site-logos/chinese-christian-bible-study-e80cec3dbe6e.webp', '/site-logos/chinese-christian-bible-study-0275f59e9b5b.webp')
)
UPDATE sites SET logo_path = icons.logo_path FROM icons
WHERE sites.slug = icons.slug AND sites.url = icons.url AND sites.logo_path = icons.previous_path;
