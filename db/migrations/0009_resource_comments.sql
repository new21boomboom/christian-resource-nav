CREATE TABLE resource_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);

CREATE INDEX idx_resource_comments_public ON resource_comments(site_id, status, reviewed_at DESC, id DESC);
CREATE INDEX idx_resource_comments_review ON resource_comments(status, id DESC);

CREATE TABLE comment_submissions (
  ip_digest TEXT NOT NULL,
  submitted_at INTEGER NOT NULL,
  body_digest TEXT NOT NULL
);
CREATE INDEX idx_comment_submissions_ip ON comment_submissions(ip_digest, submitted_at);
CREATE INDEX idx_comment_submissions_time ON comment_submissions(submitted_at);

CREATE TABLE comment_challenges_used (
  nonce TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_comment_challenges_expiry ON comment_challenges_used(expires_at);

CREATE TABLE comment_challenge_requests (
  ip_digest TEXT NOT NULL,
  requested_at INTEGER NOT NULL
);
CREATE INDEX idx_comment_challenge_requests_ip ON comment_challenge_requests(ip_digest, requested_at);
CREATE INDEX idx_comment_challenge_requests_time ON comment_challenge_requests(requested_at);
