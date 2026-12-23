ALTER TABLE sites ADD COLUMN image_paths_en TEXT NOT NULL DEFAULT '[]';
ALTER TABLE sites ADD COLUMN url_en TEXT;

-- Preserve the two previously localized images when the original English cover is still in use.
UPDATE sites
SET image_paths_en = json_array(image_path),
    image_path = CASE slug
      WHEN 'youversion-bible' THEN '/site-images/youversion-bible-zh-hans-276dd2bd3799.webp'
      ELSE '/site-images/wedevote-bible-zh-hans-f75288bab7e0.webp'
    END,
    image_paths = json_array(CASE slug
      WHEN 'youversion-bible' THEN '/site-images/youversion-bible-zh-hans-276dd2bd3799.webp'
      ELSE '/site-images/wedevote-bible-zh-hans-f75288bab7e0.webp'
    END)
WHERE slug IN ('youversion-bible', 'wedevote-bible')
  AND image_path = '/site-images/' || slug || '.webp'
  AND (image_paths = '[]' OR
    (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));
