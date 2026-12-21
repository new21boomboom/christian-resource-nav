-- Synchronize sharper icons for three public resources.
WITH icons(slug, url, previous_path, logo_path) AS (VALUES
  ('china-graduate-school-of-theology', 'https://www.cgst.edu/', '/site-logos/china-graduate-school-of-theology-9dcca21dc438.webp', '/site-logos/china-graduate-school-of-theology-4d16689d36c7.webp'),
  ('gospel-herald', 'https://www.gospelherald.com/', '/site-logos/gospel-herald-8f223c610d4f.webp', '/site-logos/gospel-herald-3ba9531860e9.webp'),
  ('ifuyin', 'https://www.fuyin.tv/', '/site-logos/ifuyin-b6bcf5dc5032.webp', '/site-logos/ifuyin-f50088a6f799.webp')
)
UPDATE sites SET logo_path = icons.logo_path FROM icons
WHERE sites.slug = icons.slug AND sites.url = icons.url AND sites.logo_path = icons.previous_path;
