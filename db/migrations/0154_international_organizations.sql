INSERT INTO tags (id, group_id, name, color, position)
SELECT 24, id, '国际机构', '#4ba873', 4 FROM tag_groups WHERE name = '来源性质'
ON CONFLICT (group_id, name) DO NOTHING;

INSERT OR IGNORE INTO site_tags (site_id, tag_id)
SELECT s.id, t.id FROM sites s CROSS JOIN tags t JOIN tag_groups g ON g.id = t.group_id
WHERE g.name = '来源性质' AND t.name = '国际机构' AND s.slug IN (
  'world-council-of-churches',
  'lausanne-movement',
  'world-evangelical-alliance',
  'gospel-operation-international',
  'ccsm-chinese-church-support-ministries',
  'cccowe',
  'salvation-army',
  'world-vision',
  'compassion-international',
  'samaritans-purse',
  'habitat-for-humanity',
  'international-justice-mission',
  'tearfund',
  'world-relief',
  'mercy-ships',
  'cedar-fund',
  'cbmc-international',
  'tmai'
);
