-- Merge the former Simplified Chinese and Traditional Chinese language tags
-- into a single Chinese tag while preserving existing site associations.

CREATE TEMP TABLE _language_tag_target (
  tag_id INTEGER PRIMARY KEY
);

-- Prefer an existing Chinese tag. Otherwise preserve the former Simplified
-- Chinese tag so old links such as ?tags=1 continue to work in seeded data.
INSERT INTO _language_tag_target (tag_id)
SELECT tags.id
FROM tags
JOIN tag_groups ON tag_groups.id = tags.group_id
WHERE tag_groups.name = '语言'
  AND tags.name IN ('中文', '简体中文', '繁体中文')
ORDER BY CASE tags.name
  WHEN '中文' THEN 0
  WHEN '简体中文' THEN 1
  ELSE 2
END, tags.id
LIMIT 1;

-- Handle installations where none of the previous Chinese tags exists.
INSERT OR IGNORE INTO tags (group_id, name, color, enabled, position)
SELECT tag_groups.id, '中文', '#7c8cf8', 1, 0
FROM tag_groups
WHERE tag_groups.name = '语言'
  AND NOT EXISTS (SELECT 1 FROM _language_tag_target);

INSERT OR IGNORE INTO _language_tag_target (tag_id)
SELECT tags.id
FROM tags
JOIN tag_groups ON tag_groups.id = tags.group_id
WHERE tag_groups.name = '语言'
  AND tags.name = '中文'
LIMIT 1;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT site_tags.site_id, _language_tag_target.tag_id
FROM site_tags
JOIN tags ON tags.id = site_tags.tag_id
JOIN tag_groups ON tag_groups.id = tags.group_id
CROSS JOIN _language_tag_target
WHERE tag_groups.name = '语言'
  AND tags.name IN ('中文', '简体中文', '繁体中文');

DELETE FROM site_tags
WHERE tag_id IN (
  SELECT tags.id
  FROM tags
  JOIN tag_groups ON tag_groups.id = tags.group_id
  WHERE tag_groups.name = '语言'
    AND tags.name IN ('中文', '简体中文', '繁体中文')
)
AND tag_id NOT IN (SELECT tag_id FROM _language_tag_target);

DELETE FROM tags
WHERE id IN (
  SELECT tags.id
  FROM tags
  JOIN tag_groups ON tag_groups.id = tags.group_id
  WHERE tag_groups.name = '语言'
    AND tags.name IN ('中文', '简体中文', '繁体中文')
)
AND id NOT IN (SELECT tag_id FROM _language_tag_target);

UPDATE tags
SET name = '中文', updated_at = CURRENT_TIMESTAMP
WHERE id IN (SELECT tag_id FROM _language_tag_target);

WITH ordered_language_tags AS (
  SELECT tags.id,
    ROW_NUMBER() OVER (ORDER BY tags.position, tags.id) - 1 AS new_position
  FROM tags
  JOIN tag_groups ON tag_groups.id = tags.group_id
  WHERE tag_groups.name = '语言'
)
UPDATE tags
SET position = (
  SELECT new_position
  FROM ordered_language_tags
  WHERE ordered_language_tags.id = tags.id
)
WHERE id IN (SELECT id FROM ordered_language_tags);

DROP TABLE _language_tag_target;
