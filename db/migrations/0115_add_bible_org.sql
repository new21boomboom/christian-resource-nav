INSERT INTO sites (id,slug,name_zh,name_original,url,short_description,description,logo_path,image_path,category_id,position,created_at,updated_at)
SELECT 258, 'bible-org', 'Bible.org 圣经资源', 'Bible.org', 'https://bible.org/', '圣经与研经资料网站，附中文圣经下载入口。', 'Bible.org 提供圣经与研经资料。中文读者可前往[中文圣经下载页面](https://bible.org/node/20253)。若出现安全验证，请按官网提示完成后继续。', NULL, '/site-images/bible-org-5892be22187a.webp', 1, 26, '2026-12-19 12:44:15', '2026-12-19 12:44:15'
WHERE EXISTS (SELECT 1 FROM categories WHERE id=1) ON CONFLICT(slug) DO NOTHING;
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT sites.id,tags.id FROM sites JOIN tags ON tags.id IN (1,3,12) WHERE sites.slug='bible-org';
INSERT INTO site_translations (slug,locale,display_name,short_description,description) VALUES
  ('bible-org', 'zh-Hant', 'Bible.org 聖經資源', '聖經與研經資料網站，附中文聖經下載入口。', 'Bible.org 提供聖經與研經資料。中文讀者可前往[中文聖經下載頁面](https://bible.org/node/20253)。若出現安全驗證，請按官網提示完成後繼續。'),
  ('bible-org', 'en', 'Bible.org', 'Bible study resources and a Chinese Bible download page.', 'Bible.org offers Bible study resources. For Chinese editions, visit the [Chinese Bible download page](https://bible.org/node/20253). The site may ask you to complete a browser verification step.') ON CONFLICT(slug,locale) DO NOTHING;
