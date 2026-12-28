DELETE FROM site_check_leases WHERE site_id IN (
  SELECT id FROM sites WHERE slug = 'world-vision' AND url = 'https://www.worldvision.org.tw/' AND deleted_at IS NULL
);

UPDATE site_translations
SET description = CASE locale
  WHEN 'zh-Hant' THEN '世界宣明會與兒童、家庭及當地社區合作，推動兒童助養、社區發展和災害救援。也可瀏覽[台灣世界展望會官網](https://www.worldvision.org.tw/)，了解台灣的事工與服務。'
  WHEN 'en' THEN 'World Vision works with children, families, and communities through child sponsorship, community development, and disaster relief. For its work in Taiwan, visit [World Vision Taiwan](https://www.worldvision.org.tw/).'
END
WHERE slug = 'world-vision' AND locale IN ('zh-Hant', 'en') AND EXISTS (
  SELECT 1 FROM sites WHERE slug = 'world-vision' AND url = 'https://www.worldvision.org.tw/' AND deleted_at IS NULL
);

UPDATE sites
SET url = 'https://www.worldvision.org.hk/',
    description = '世界宣明会与儿童、家庭及当地社区合作，开展儿童助养、社区发展和灾害救援。也可访问[台湾世界展望会官网](https://www.worldvision.org.tw/)，了解台湾的事工与服务。',
    image_path = '/site-images/world-vision-hk-56f23e0a513a.webp',
    image_paths = json_array('/site-images/world-vision-hk-56f23e0a513a.webp'),
    health_status = 'UNKNOWN', health_checked_at = NULL, health_last_success_at = NULL,
    health_consecutive_failures = 0, health_auto_http_status = NULL, updated_at = CURRENT_TIMESTAMP
WHERE slug = 'world-vision' AND url = 'https://www.worldvision.org.tw/' AND deleted_at IS NULL;
