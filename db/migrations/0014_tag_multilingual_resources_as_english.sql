-- Backfill the English tag for resources already tagged as multilingual.
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT existing.site_id, english.id
FROM site_tags existing
JOIN tags multilingual ON multilingual.id = existing.tag_id AND multilingual.name = '多语言'
JOIN tag_groups language ON language.id = multilingual.group_id AND language.name = '语言'
JOIN tags english ON english.group_id = language.id AND english.name = '英文'
WHERE NOT EXISTS (
  SELECT 1 FROM site_tags tagged
  WHERE tagged.site_id = existing.site_id AND tagged.tag_id = english.id
);
