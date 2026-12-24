UPDATE sites
SET description = description || '手机用户可前往[官方 App 下载与安装说明](https://www.chinesebible.org.hk/hk/app-faq.php)。',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'chinese-bible-international'
  AND instr(description, 'https://www.chinesebible.org.hk/hk/app-faq.php') = 0;

UPDATE site_translations
SET description = description || CASE locale
  WHEN 'zh-Hant' THEN '手機用戶可前往[官方 App 下載與安裝說明](https://www.chinesebible.org.hk/hk/app-faq.php)。'
  WHEN 'en' THEN ' See the [official app download and installation guide (Chinese)](https://www.chinesebible.org.hk/hk/app-faq.php).'
END
WHERE slug = 'chinese-bible-international' AND locale IN ('zh-Hant', 'en')
  AND instr(description, 'https://www.chinesebible.org.hk/hk/app-faq.php') = 0;
