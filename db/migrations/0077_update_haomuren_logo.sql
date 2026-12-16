-- Use the high-resolution wordmark cropped from the official header.
UPDATE sites
SET logo_path = '/site-logos/haomuren-hd.png', updated_at = CURRENT_TIMESTAMP
WHERE slug = 'haomuren' AND logo_path = '/site-logos/haomuren.png';
