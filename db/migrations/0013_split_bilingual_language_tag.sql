-- Existing bilingual resources must keep working in both language filters.
INSERT OR IGNORE INTO tags (group_id, name, color, position)
SELECT old.group_id, label.name, old.color, old.position
FROM tags old JOIN tag_groups g ON g.id = old.group_id
CROSS JOIN (SELECT '中文' AS name UNION ALL SELECT '英文') label
WHERE g.name = '语言' AND old.name = '中英双语';

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT st.site_id, replacement.id
FROM site_tags st JOIN tags old ON old.id = st.tag_id
JOIN tag_groups g ON g.id = old.group_id
JOIN tags replacement ON replacement.group_id = g.id AND replacement.name IN ('中文', '英文')
WHERE g.name = '语言' AND old.name = '中英双语';

UPDATE tags
SET position = position - 1
WHERE EXISTS (
  SELECT 1 FROM tags old JOIN tag_groups g ON g.id = old.group_id
  WHERE g.name = '语言' AND old.name = '中英双语' AND old.group_id = tags.group_id
    AND old.position < tags.position
);

DELETE FROM site_tags WHERE tag_id IN (
  SELECT t.id FROM tags t JOIN tag_groups g ON g.id = t.group_id
  WHERE g.name = '语言' AND t.name = '中英双语'
);
DELETE FROM tags WHERE name = '中英双语' AND group_id IN (SELECT id FROM tag_groups WHERE name = '语言');

-- Record official English editions without changing the linked URLs or other tags.
WITH verified(slug) AS (VALUES
  ('stream-of-praise'),               -- https://sop.org/en/
  ('got-questions-chinese'),          -- https://www.gotquestions.org/
  ('hong-kong-bible-society'),         -- https://www.hkbs.org.hk/en-us
  ('alliance-bible-seminary'),        -- https://www.abs.edu/en/
  ('wedevote-bible'),                 -- https://wd.bible/en/
  ('9marks-core-seminars'),           -- https://www.capitolhillbaptist.org/resources/core-seminars/
  ('chinese-christian-bible-study'),  -- https://www.ccbiblestudy.org/index-E.htm
  ('new-heart-music'),                -- English toggle on the same official homepage
  ('alpha-taiwan'),                   -- https://taiwan.alpha.org/?lang=en
  ('in-touch-chinese')                -- Official English In Touch resources linked from its Chinese site
)
INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, english.id
FROM verified v JOIN sites s ON s.slug = v.slug
JOIN tag_groups g ON g.name = '语言'
JOIN tags chinese ON chinese.group_id = g.id AND chinese.name = '中文'
JOIN tags english ON english.group_id = g.id AND english.name = '英文'
JOIN site_tags st ON st.site_id = s.id AND st.tag_id = chinese.id
WHERE s.published = 1 AND s.deleted_at IS NULL;
