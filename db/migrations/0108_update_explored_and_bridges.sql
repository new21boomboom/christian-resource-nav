UPDATE sites SET name_zh='基督教探索', logo_path='/site-logos/christianity-explored-chinese-c2e2aa76d62d.webp', updated_at=CURRENT_TIMESTAMP
WHERE slug='christianity-explored-chinese';
UPDATE site_translations SET display_name='基督教探索'
WHERE slug='christianity-explored-chinese' AND locale='zh-Hant';
INSERT OR IGNORE INTO site_tags (site_id,tag_id)
SELECT id,3 FROM sites WHERE slug IN ('christianity-explored-chinese','bridges-chinese-network');
