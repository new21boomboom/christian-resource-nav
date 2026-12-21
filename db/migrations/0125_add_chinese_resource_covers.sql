UPDATE sites
SET image_path = '/site-images/afcspace-f8e46a658208.webp', image_paths = json_array('/site-images/afcspace-f8e46a658208.webp')
WHERE slug = 'afcspace' AND image_path IS NULL AND image_paths = '[]';

UPDATE sites
SET image_path = '/site-images/dao-voices-85f2fd713216.webp', image_paths = json_array('/site-images/dao-voices-85f2fd713216.webp')
WHERE slug = 'dao-voices' AND image_path IS NULL AND image_paths = '[]';

UPDATE sites
SET image_path = '/site-images/fenzhi-bible-study-b727ca455400.webp', image_paths = json_array('/site-images/fenzhi-bible-study-b727ca455400.webp')
WHERE slug = 'fenzhi-bible-study' AND image_path IS NULL AND image_paths = '[]';
