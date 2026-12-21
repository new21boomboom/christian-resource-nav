UPDATE sites SET name_zh = name_original
WHERE slug IN ('resound-worship', 'worshipcommons') AND name_zh <> name_original;

UPDATE site_translations
SET display_name = CASE slug WHEN 'resound-worship' THEN 'Resound Worship' ELSE 'WorshipCommons' END
WHERE locale = 'zh-Hant' AND slug IN ('resound-worship', 'worshipcommons');
