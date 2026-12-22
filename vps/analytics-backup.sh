#!/bin/sh
set -eu
umask 077
database=/var/lib/gracemap/analytics.sqlite
test -f "$database" || exit 0
root=/var/backups/gracemap/analytics
mkdir -p "$root"
temporary=$(mktemp -d "$root/.tmp.XXXXXX")
trap 'rm -f "$temporary/summary.sql" "$temporary/summary.sqlite"; rmdir "$temporary"' EXIT
sqlite3 -batch -bail -readonly "$database" '.timeout 5000' '.dump meta metrics resources' > "$temporary/summary.sql"
sqlite3 -batch -bail "$temporary/summary.sqlite" < "$temporary/summary.sql"
test "$(sqlite3 -batch -bail "$temporary/summary.sqlite" 'PRAGMA integrity_check')" = ok
test "$(sqlite3 -batch -bail "$temporary/summary.sqlite" "SELECT count(*) FROM sqlite_schema WHERE type='table' AND name IN ('meta','metrics','resources')")" = 3
mv "$temporary/summary.sqlite" "$root/$(date -u '+%Y%m%d-%H%M%S').sqlite"
find "$root" -maxdepth 1 -name '*.sqlite' -type f -mmin +10080 -delete
