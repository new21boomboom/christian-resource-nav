#!/bin/sh
set -eu
umask 027
directory=/var/lib/gracemap/geoip
month=$(date -u '+%Y-%m')
test ! -f "$directory/month" || test "$(cat "$directory/month")" != "$month" || exit 0
archive=$(mktemp "$directory/.download.XXXXXX")
database=$(mktemp "$directory/.database.XXXXXX")
trap 'rm -f "$archive" "$database" "$directory/.month"' EXIT
curl --fail --silent --show-error --max-time 180 --max-filesize 150000000 \
  "https://download.db-ip.com/free/dbip-city-lite-$month.mmdb.gz" -o "$archive"
gzip -dc "$archive" > "$database"
result=$(printf '8.8.8.8\n2400:3200::1\n' | /usr/bin/python3 /srv/gracemap/analytics-geo.py "$database")
printf '%s' "$result" | /usr/bin/python3 -c 'import json,sys; rows=json.load(sys.stdin); assert len(rows)==2 and rows[0][0]'
mv -f "$database" "$directory/city.mmdb"
printf '%s\n' "$month" > "$directory/.month"
mv -f "$directory/.month" "$directory/month"
