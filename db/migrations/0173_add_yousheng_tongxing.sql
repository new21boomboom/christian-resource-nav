INSERT INTO sites (id, slug, name_zh, name_original, url, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, category_id, featured, position)
SELECT 327, 'yousheng-tongxing', '友声同行', 'Friends’ Voice', 'https://ystx.org/', '好牧人事工的华语音频应用，收听圣经讲解、家庭节目和诗歌。', '「友声同行」是好牧人事工的华语音频应用。想听经文讲解，可打开「圣经讲解」；和孩子一起听，可从「少儿家庭」开始。还有诗歌、生活和培训节目。

[下载与安装指南](https://minio.cmmio.uk/sha/ystx.html) · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)', '/site-logos/yousheng-tongxing-f53dfa64ca99.webp', '/site-images/yousheng-tongxing-d2dd87257cce.webp', '["/site-images/yousheng-tongxing-d2dd87257cce.webp"]', '["/site-images/yousheng-tongxing-d2dd87257cce.webp"]',
  5, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 5), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 5 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t WHERE s.slug = 'yousheng-tongxing' AND t.id IN (1, 12, 14, 15, 20);

WITH translations(slug, locale, display_name, short_description, description) AS (VALUES
  ('yousheng-tongxing', 'zh-Hant', '友聲同行', '好牧人事工的華語音訊應用程式，可收聽聖經講解、家庭節目和詩歌。', '「友聲同行」是好牧人事工的華語音訊應用程式。想聽經文講解，可開啟「聖經講解」；和孩子一起聽，可從「少兒家庭」開始。另有詩歌、生活和培訓節目。

[下載與安裝指南](https://minio.cmmio.uk/sha/ystx.html) · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)'),
  ('yousheng-tongxing', 'en', 'Friends’ Voice', 'Christian audio in Chinese, including Bible teaching, family programs and hymns.', 'Friends’ Voice is a Chinese-language Christian audio app from 好牧人事工. Browse Bible teaching, family programs, hymns, practical Christian living and training. The web app and its content are in Chinese.

[Download and installation guide (Chinese)](https://minio.cmmio.uk/sha/ystx.html) · [Google Play](https://play.google.com/store/apps/details?id=com.cm.ystx) · [App Store](https://apps.apple.com/us/app/id6747029760)')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT t.* FROM translations t JOIN sites s ON s.slug = t.slug WHERE 1
ON CONFLICT (slug, locale) DO NOTHING;
