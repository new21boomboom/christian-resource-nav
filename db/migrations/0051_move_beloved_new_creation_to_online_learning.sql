UPDATE sites
SET category_id = 2,
    position = COALESCE((SELECT MAX(position) + 1 FROM sites WHERE category_id = 2 AND deleted_at IS NULL), 0),
    description = REPLACE(description, '网站自述由英国团队创建，公开介绍未列出所属教会或完整信仰声明。', ''),
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'beloved-new-creation' AND category_id = 1 AND deleted_at IS NULL;

UPDATE site_translations
SET description = CASE locale
  WHEN 'zh-Hant' THEN REPLACE(description, '網站自述由英國團隊創建，公開介紹未列出所屬教會或完整信仰聲明。', '')
  WHEN 'en' THEN REPLACE(description, ' The site describes its founders as a UK-based team. Its public introduction does not list a church affiliation or a full statement of faith.', '')
END
WHERE slug = 'beloved-new-creation' AND locale IN ('zh-Hant', 'en');
