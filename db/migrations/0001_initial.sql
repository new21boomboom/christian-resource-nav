PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  site_name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  logo_path TEXT,
  hero_text TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  about_text TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  enabled INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tag_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  selection_mode TEXT NOT NULL DEFAULT 'multiple' CHECK (selection_mode IN ('single', 'multiple')),
  enabled INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL REFERENCES tag_groups(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#7c8cf8',
  enabled INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(group_id, name)
);

CREATE TABLE IF NOT EXISTS sites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_zh TEXT NOT NULL,
  name_original TEXT,
  url TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  logo_path TEXT,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  availability_status TEXT NOT NULL DEFAULT 'UNTESTED' CHECK (availability_status IN ('DIRECT', 'UNSTABLE', 'PARTIAL', 'BLOCKED', 'UNTESTED')),
  availability_checked_at TEXT,
  availability_note TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  deleted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_tags (
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE RESTRICT,
  PRIMARY KEY(site_id, tag_id)
);

CREATE TABLE IF NOT EXISTS availability_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  checked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  http_status INTEGER,
  final_url TEXT,
  duration_ms INTEGER NOT NULL,
  error_message TEXT,
  confirmed INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_sites_public ON sites(published, deleted_at, category_id, position);
CREATE INDEX IF NOT EXISTS idx_sites_slug ON sites(slug);
CREATE INDEX IF NOT EXISTS idx_site_tags_tag ON site_tags(tag_id, site_id);
CREATE INDEX IF NOT EXISTS idx_tags_group ON tags(group_id, position);

INSERT OR IGNORE INTO site_settings (
  id, site_name, subtitle, hero_text, primary_color, about_text
) VALUES (
  1,
  '基督资源导航',
  '发现可靠、清晰、好用的基督教数字资源',
  '在这里找到圣经、课程、教会、院校、软件与媒体资源。',
  '#36b7c9',
  '本站是一个轻量的基督教资源导航，只整理并介绍公开的外部网站、APP与软件，不托管课程、文章、音视频或安装包。所有链接均指向资源提供方。'
);
