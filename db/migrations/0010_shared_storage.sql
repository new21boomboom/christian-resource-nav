CREATE TABLE admin_login_attempts (
  ip_digest TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_admin_login_attempts_expiry ON admin_login_attempts(expires_at);

-- Cleared in the same import transaction. Retains comments when a legacy backup omits them.
CREATE TABLE backup_preserved_comments (
  id INTEGER PRIMARY KEY,
  site_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
