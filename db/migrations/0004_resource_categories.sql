CREATE TABLE site_extra_categories (
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  PRIMARY KEY (site_id, category_id)
);
CREATE INDEX idx_site_extra_category ON site_extra_categories(category_id, site_id);
ALTER TABLE sites ADD COLUMN google_play_url TEXT;
ALTER TABLE sites ADD COLUMN app_store_url TEXT;
