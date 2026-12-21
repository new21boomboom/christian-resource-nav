CREATE TABLE site_translations (
  slug TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('zh-Hant', 'en')),
  display_name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  PRIMARY KEY (slug, locale)
) WITHOUT ROWID;
