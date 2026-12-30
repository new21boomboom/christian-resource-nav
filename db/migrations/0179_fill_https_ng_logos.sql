UPDATE sites SET logo_path = '/site-logos/chinese-christian-training-resource-center-913da07f6820.webp', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'chinese-christian-training-resource-center' AND COALESCE(logo_path, '') = '' AND deleted_at IS NULL;

UPDATE sites SET logo_path = '/site-logos/scripture-union-hong-kong-41bf36fb9b17.webp', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'scripture-union-hong-kong' AND COALESCE(logo_path, '') = '' AND deleted_at IS NULL;

UPDATE sites SET logo_path = '/site-logos/charles-simeon-trust-e92017b7fae1.webp', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'charles-simeon-trust' AND COALESCE(logo_path, '') = '' AND deleted_at IS NULL;

UPDATE sites SET logo_path = '/site-logos/bible-online-learner-0193ac392ce8.webp', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'bible-online-learner' AND COALESCE(logo_path, '') = '' AND deleted_at IS NULL;

UPDATE sites SET logo_path = '/site-logos/david-yen-audio-bible-48d5639ead3a.webp', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'david-yen-audio-bible' AND COALESCE(logo_path, '') = '' AND deleted_at IS NULL;
