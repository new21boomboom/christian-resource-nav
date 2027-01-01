ALTER TABLE site_settings ADD COLUMN home_site_order TEXT CHECK (home_site_order IS NULL OR json_type(home_site_order) = 'array');
CREATE TRIGGER catalog_home_order_update AFTER UPDATE OF home_site_order ON site_settings
BEGIN
  UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
END;
