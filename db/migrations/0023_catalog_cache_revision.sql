-- Bump the public list revision atomically with catalog edits, not with routine probe updates.
CREATE TABLE IF NOT EXISTS catalog_cache_revision (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO catalog_cache_revision (id) VALUES (1);

CREATE TRIGGER IF NOT EXISTS catalog_cache_site_update
AFTER UPDATE OF featured, mainland_access_status, availability_status, availability_checked_at,
  slug, name_zh, name_original, url, short_description, description, logo_path, image_path,
  category_id, google_play_url, app_store_url, published, position, deleted_at ON sites
BEGIN
  UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS catalog_cache_site_insert AFTER INSERT ON sites
BEGIN
  UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS catalog_cache_site_delete AFTER DELETE ON sites
BEGIN
  UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
END;
