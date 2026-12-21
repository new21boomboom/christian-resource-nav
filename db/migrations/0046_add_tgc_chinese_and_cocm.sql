INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 143) THEN NULL ELSE 143 END,
  'tgc-chinese', '福音联盟中文站', 'The Gospel Coalition', 'https://www.tgcchinese.org/', '提供简体和繁体的基督教文章、问答、书评与视频。', '福音联盟（The Gospel Coalition，TGC）的中文网站，收录圣经、神学、教会生活与信仰实践相关的文章、问答、书评和视频。可切换到[正体中文站](https://tc.tgcchinese.org/)。机构的信仰立场见[奠基文件](https://www.tgcchinese.org/about/foundation-documents)，转载和使用资源的条件见[内容许可授权](https://www.tgcchinese.org/permissions)。', '/site-logos/tgc-chinese.png', '/site-images/tgc-chinese.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-07 13:13:33', '2026-12-07 13:13:33'
FROM categories c WHERE c.id = 2
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'tgc-chinese' AND tags.id IN (1, 12, 17);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '福音聯盟中文站', '提供簡體和繁體的基督教文章、問答、書評與影片。', '福音聯盟（The Gospel Coalition，TGC）的中文網站，收錄聖經、神學、教會生活與信仰實踐相關的文章、問答、書評和影片。可切換到[正體中文站](https://tc.tgcchinese.org/)。機構的信仰立場見[奠基文件](https://www.tgcchinese.org/about/foundation-documents)，轉載和使用資源的條件見[內容許可授權](https://www.tgcchinese.org/permissions)。'),
  ('en', 'The Gospel Coalition Chinese', 'Christian articles, Q&As, book reviews, and videos in Simplified and Traditional Chinese.', 'The Gospel Coalition’s Chinese site publishes articles, Q&As, book reviews, and videos about Scripture, theology, church life, and Christian practice. A [Traditional Chinese edition](https://tc.tgcchinese.org/) is also available. See the [foundation documents](https://www.tgcchinese.org/about/foundation-documents) for its beliefs and the [permissions page](https://www.tgcchinese.org/permissions) for reuse terms.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'tgc-chinese', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'tgc-chinese')
ON CONFLICT (slug, locale) DO NOTHING;

INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT CASE WHEN EXISTS (SELECT 1 FROM sites WHERE id = 144) THEN NULL ELSE 144 END,
  'cocm-uk', '基督教华侨布道会', 'Chinese Overseas Christian Mission', 'https://www.cocm.org.uk/sc', '英国华人宣教机构，提供教会资讯、普通话与粤语事工、营会和培训。', '基督教华侨布道会（COCM）是在英国注册的基督教慈善机构，服务英国及欧洲的华人群体。官网可查阅华人教会资讯、普通话和粤语事工、营会及培训。可参阅[机构使命](https://www.cocm.org.uk/sc-4)和[信仰宣言](https://www.cocm.org.uk/sc-1)，也可访问[英文站](https://www.cocm.org.uk/)。', '/site-logos/cocm-uk.png', '/site-images/cocm-uk.webp',
  c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id AND deleted_at IS NULL), 0), '2026-12-07 13:13:33', '2026-12-07 13:13:33'
FROM categories c WHERE c.id = 3
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT sites.id, tags.id FROM sites CROSS JOIN tags
WHERE sites.slug = 'cocm-uk' AND tags.id IN (1, 3, 9, 12, 17);

WITH copy (locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '基督教華僑佈道會', '英國華人宣教機構，提供教會資訊、普通話與粵語事工、營會和培訓。', '基督教華僑佈道會（COCM）是在英國註冊的基督教慈善機構，服務英國及歐洲的華人群體。官網可查閱華人教會資訊、普通話和粵語事工、營會及培訓。可參閱[機構使命](https://www.cocm.org.uk/sc-4)和[信仰宣言](https://www.cocm.org.uk/sc-1)，也可前往[英文站](https://www.cocm.org.uk/)。'),
  ('en', 'Chinese Overseas Christian Mission', 'A UK Christian mission with Chinese church information, Mandarin and Cantonese ministries, camps, and training.', 'Chinese Overseas Christian Mission (COCM) is a UK-registered Christian charity serving Chinese communities in the UK and Europe. Its website lists Chinese churches, Mandarin and Cantonese ministries, camps, and training. See its [mission page](https://www.cocm.org.uk/sc-4) and [statement of faith](https://www.cocm.org.uk/sc-1), or visit its [English website](https://www.cocm.org.uk/).')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT 'cocm-uk', locale, display_name, short_description, description FROM copy
WHERE EXISTS (SELECT 1 FROM sites WHERE slug = 'cocm-uk')
ON CONFLICT (slug, locale) DO NOTHING;
