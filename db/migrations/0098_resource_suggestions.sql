CREATE TABLE IF NOT EXISTS resource_suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','APPROVED','REJECTED')),
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_suggestions_queue ON resource_suggestions(status,id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_suggestions_pending_url ON resource_suggestions(url) WHERE status='PENDING';
