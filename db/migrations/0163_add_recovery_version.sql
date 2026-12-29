INSERT INTO sites (id, slug, name_zh, name_original, url, url_en, short_description, description,
  logo_path, image_path, image_paths, image_paths_en, google_play_url, app_store_url, category_id, featured, position)
SELECT 304, 'recovery-version', '圣经恢复本', 'Holy Bible Recovery Version',
  'https://recoveryversion.com.tw/', 'https://recoveryversion.bible/',
  '在线阅读和检索恢复本经文，支持简繁切换，适合与和合本、新译本对照研读。',
  '台湾福音书房提供的《圣经恢复本》网页版可按书卷、章节或关键词查找经文。研读时，可以把同一段经文与和合本、新译本对照，留意不同译本的用词。恢复本的纲目、注解和串珠是辅助研读的资料，并非经文本身。新约注解由李常受撰写，旧约注解主要依据他的《生命读经》编写。详见[编译说明](https://recoveryversion.com.tw/about)及[中文版电子圣经下载页](https://bible.twgbr.org/)。',
  '/site-logos/recovery-version-a6195295e6a3.webp', '/site-images/recovery-version-ecf28f6db8ed.webp',
  '["/site-images/recovery-version-ecf28f6db8ed.webp"]', '["/site-images/recovery-version-a3bd2aa276f5.webp"]',
  'https://play.google.com/store/apps/details?id=tw.org.twgbr.android.bible', 'https://apps.apple.com/app/id353525092',
  1, 0, COALESCE((SELECT MAX(position) FROM sites WHERE category_id = 1), -1) + 1
WHERE EXISTS (SELECT 1 FROM categories WHERE id = 1 AND enabled = 1)
ON CONFLICT (slug) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t
WHERE s.slug = 'recovery-version' AND t.id IN (1, 3, 7, 12, 13, 14, 17);

WITH translations(locale, display_name, short_description, description) AS (VALUES
  ('zh-Hant', '聖經恢復本', '線上閱讀和檢索恢復本經文，支援簡繁切換，適合與和合本、新譯本對照研讀。',
   '臺灣福音書房提供的《聖經恢復本》網頁版可按書卷、章節或關鍵字查找經文。研讀時，可以把同一段經文與和合本、新譯本對照，留意不同譯本的用詞。恢復本的綱目、註解和串珠是輔助研讀的資料，並非經文本身。新約註解由李常受撰寫，舊約註解主要依據他的《生命讀經》編寫。詳見[編譯說明](https://recoveryversion.com.tw/about)及[中文版電子聖經下載頁](https://bible.twgbr.org/)。'),
  ('en', 'Holy Bible Recovery Version', 'Read the Recovery Version online and compare its wording with other Bible translations.',
   'Select [Read Online](https://text.recoveryversion.bible/) for the English Bible text without notes. The study edition includes outlines, footnotes and cross-references. Witness Lee wrote the New Testament notes, and the Old Testament notes draw primarily on his Life-study of the Bible. The app store links below are for the Chinese edition from Taiwan Gospel Book Room.')
)
INSERT INTO site_translations (slug, locale, display_name, short_description, description)
SELECT s.slug, t.* FROM sites s CROSS JOIN translations t WHERE s.slug = 'recovery-version'
ON CONFLICT (slug, locale) DO NOTHING;
