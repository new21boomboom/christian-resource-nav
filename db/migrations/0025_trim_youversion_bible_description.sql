UPDATE sites
SET description = REPLACE(description, '不同地区的可用性因授权而有所不同，', ''),
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'youversion-bible' AND INSTR(description, '不同地区的可用性因授权而有所不同，') > 0;

UPDATE site_translations
SET description = REPLACE(description, '不同地區的可用性因授權而有所不同，', '')
WHERE slug = 'youversion-bible' AND locale = 'zh-Hant';

UPDATE site_translations
SET description = REPLACE(description, ' Availability varies by region and license.', '')
WHERE slug = 'youversion-bible' AND locale = 'en';
