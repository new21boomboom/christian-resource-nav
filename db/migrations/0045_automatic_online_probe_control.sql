-- NULL = no result under this version; 0 = automatic probe completed without an HTTP response.
ALTER TABLE sites ADD COLUMN health_auto_http_status INTEGER
  CHECK (health_auto_http_status IS NULL OR health_auto_http_status = 0 OR health_auto_http_status BETWEEN 100 AND 999);
