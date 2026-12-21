UPDATE sites SET logo_path = '/site-logos/bible-org-8fdd49bfb8f9.webp', description = 'Bible.org 提供圣经与研经资料。中文读者可前往[中文圣经下载页面](https://bible.org/node/20253)。', updated_at = CURRENT_TIMESTAMP WHERE slug = 'bible-org';
UPDATE site_translations SET description = 'Bible.org 提供聖經與研經資料。中文讀者可前往[中文聖經下載頁面](https://bible.org/node/20253)。' WHERE slug = 'bible-org' AND locale = 'zh-Hant';
UPDATE site_translations SET description = 'Bible.org offers Bible study resources. For Chinese editions, visit the [Chinese Bible download page](https://bible.org/node/20253).' WHERE slug = 'bible-org' AND locale = 'en';
