ALTER TABLE categories ADD COLUMN site_order TEXT CHECK (site_order IS NULL OR json_type(site_order) = 'array');
