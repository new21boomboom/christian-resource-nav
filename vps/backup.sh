#!/bin/sh
set -eu
umask 077
root=/var/backups/gracemap
mkdir -p "$root"
stamp=$(date -u +%Y%m%d-%H%M%S)
tmp=$(mktemp -d "$root/.tmpXXXXXX")
trap 'rm -f "$tmp/live.sqlite"; rmdir "$tmp"' EXIT
cd /var/lib/gracemap
sqlite3 live.sqlite ".timeout 15000" ".backup '$tmp/live.sqlite'"
test "$(sqlite3 "$tmp/live.sqlite" 'pragma integrity_check; pragma foreign_key_check;')" = ok
tar czf "$root/$stamp.part" uploads -C "$tmp" live.sqlite -C /srv/gracemap/web site-images site-logos
tar tzf "$root/$stamp.part" >/dev/null
mv "$root/$stamp.part" "$root/$stamp.tar.gz"
find "$root" -name '*.tar.gz' -type f -mmin +10080 -delete
