-- Add the Uyghur Bible Society's Chinese Scripture index.
INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description, logo_path, image_path, category_id, position, created_at, updated_at)
SELECT 131, 'uyghur-bible-society', '维吾尔语圣经协会', 'Uyghur Bible Society', 'https://cn.umkj.org/shengjing/', '维吾尔语圣经翻译机构，提供中文书卷索引、维吾尔语经文在线阅读和 PDF 下载。', '维吾尔语圣经协会致力于将圣经翻译成现代维吾尔语。可以从中文索引按书卷查找旧约与新约经文，前往[在线阅读](https://cn.umkj.org/shengjing/zaixian_yuedu/)或[下载 PDF](https://cn.umkj.org/shengjing/xiazai/)。YouVersion 提供[现代维吾尔语译本 HZUT](https://www.bible.com/languages/uig)（部分章节有音频），也可阅读[西里尔字母版 HZUTCYR](https://www.bible.com/languages/uig_cyr)。另有[英文站](https://en.umkj.org/)可查看协会与翻译项目。', '/site-logos/uyghur-bible-society.png', '/site-images/uyghur-bible-society.webp',
       c.id, COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = c.id), 0), '2026-12-06 07:31:57', '2026-12-06 07:31:57'
FROM categories c WHERE c.id = 1
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'uyghur-bible-society' AND t.id IN (1, 3, 5, 12, 17, 20);

WITH copy (slug, locale, display_name, short_description, description) AS (
  VALUES
  ('uyghur-bible-society', 'zh-Hant', '維吾爾語聖經協會', '維吾爾語聖經翻譯機構，提供中文書卷索引、維吾爾語經文線上閱讀及 PDF 下載。', '維吾爾語聖經協會致力於將聖經翻譯成現代維吾爾語。可從中文索引按書卷查找舊約與新約經文，前往[線上閱讀](https://cn.umkj.org/shengjing/zaixian_yuedu/)或[下載 PDF](https://cn.umkj.org/shengjing/xiazai/)。YouVersion 提供[現代維吾爾語譯本 HZUT](https://www.bible.com/languages/uig)（部分章節有音訊）和[西里爾字母版 HZUTCYR](https://www.bible.com/languages/uig_cyr)。可到[英文網站](https://en.umkj.org/)了解協會及翻譯計劃。'),
  ('uyghur-bible-society', 'en', 'Uyghur Bible Society', 'Modern Uyghur Bible translation, with a Chinese book index, online reading, and PDF downloads.', 'The Uyghur Bible Society translates Scripture into modern Uyghur. Its Chinese book index points to Old and New Testament passages available for [online reading](https://cn.umkj.org/shengjing/zaixian_yuedu/) and [PDF download](https://cn.umkj.org/shengjing/xiazai/). YouVersion offers the [modern Uyghur translation (HZUT)](https://www.bible.com/languages/uig), with audio for selected chapters, and a [Cyrillic edition (HZUTCYR)](https://www.bible.com/languages/uig_cyr). The [English-language site](https://en.umkj.org/) provides information on the society and its translation work.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT slug, locale, display_name, short_description, description
FROM copy WHERE EXISTS (SELECT 1 FROM sites WHERE sites.slug = copy.slug)
ON CONFLICT (slug, locale) DO NOTHING;
