ALTER TABLE sites ADD COLUMN image_paths TEXT NOT NULL DEFAULT '[]';

UPDATE sites
SET image_paths = json_array(image_path)
WHERE image_path IS NOT NULL AND image_path <> '';
