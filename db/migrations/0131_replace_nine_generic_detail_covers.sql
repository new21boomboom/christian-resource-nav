UPDATE sites
SET image_path = '/site-images/thirdmill-cover-290d04d25ec1.webp', image_paths = json_array('/site-images/thirdmill-cover-290d04d25ec1.webp')
WHERE slug = 'thirdmill' AND image_path = '/site-images/thirdmill.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/thirdmill.webp'));

UPDATE sites
SET image_path = '/site-images/sovereign-grace-music-cover-d131d8c9fe56.webp', image_paths = json_array('/site-images/sovereign-grace-music-cover-d131d8c9fe56.webp')
WHERE slug = 'sovereign-grace-music' AND image_path = '/site-images/sovereign-grace-music.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/sovereign-grace-music.webp'));

UPDATE sites
SET image_path = '/site-images/holy-light-bible-geography-cover-1987bfd14f08.webp', image_paths = json_array('/site-images/holy-light-bible-geography-cover-1987bfd14f08.webp')
WHERE slug = 'holy-light-bible-geography' AND image_path = '/site-images/holy-light-bible-geography.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/holy-light-bible-geography.webp'));

UPDATE sites
SET image_path = '/site-images/open-doors-hong-kong-cover-93752235cdd7.webp', image_paths = json_array('/site-images/open-doors-hong-kong-cover-93752235cdd7.webp')
WHERE slug = 'open-doors-hong-kong' AND image_path = '/api/uploads/open-doors-hong-kong-cover-9fe9e5f10703af5e.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/api/uploads/open-doors-hong-kong-cover-9fe9e5f10703af5e.webp'));

UPDATE sites
SET image_path = '/site-images/oursweb-church-directory-cover-8fc4566dadae.webp', image_paths = json_array('/site-images/oursweb-church-directory-cover-8fc4566dadae.webp')
WHERE slug = 'oursweb-church-directory' AND image_path = '/api/uploads/oursweb-church-directory-cover-ff359c3308b2c574.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/api/uploads/oursweb-church-directory-cover-ff359c3308b2c574.webp'));

UPDATE sites
SET image_path = '/site-images/christian-leaders-christian-foundations-cover-0711a3f0d84f.webp', image_paths = json_array('/site-images/christian-leaders-christian-foundations-cover-0711a3f0d84f.webp')
WHERE slug = 'christian-leaders-christian-foundations' AND image_path = '/site-images/christian-leaders-christian-foundations.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/christian-leaders-christian-foundations.webp'));

UPDATE sites
SET image_path = '/site-images/mountain-view-chinese-christian-church-cover-4c8206c32a35.webp', image_paths = json_array('/site-images/mountain-view-chinese-christian-church-cover-4c8206c32a35.webp')
WHERE slug = 'mountain-view-chinese-christian-church' AND image_path = '/site-images/mountain-view-chinese-christian-church.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/mountain-view-chinese-christian-church.webp'));

UPDATE sites
SET image_path = '/site-images/chinese-christian-gospel-church-canada-cover-d68653c4f98d.webp', image_paths = json_array('/site-images/chinese-christian-gospel-church-canada-cover-d68653c4f98d.webp')
WHERE slug = 'chinese-christian-gospel-church-canada' AND image_path = '/site-images/chinese-christian-gospel-church-canada.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/chinese-christian-gospel-church-canada.webp'));

UPDATE sites
SET image_path = '/site-images/christ-worship-centre-cover-543231d0968c.webp', image_paths = json_array('/site-images/christ-worship-centre-cover-543231d0968c.webp')
WHERE slug = 'christ-worship-centre' AND image_path = '/site-images/christ-worship-centre.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = '/site-images/christ-worship-centre.webp'));
