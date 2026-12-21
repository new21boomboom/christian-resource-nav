#!/bin/sh
set -eu
cd /root/units
install -m 755 backup.sh /usr/local/sbin/gracemap-backup
for task in serve publish probe backup; do
  type=oneshot
  run="User=gracemap
Group=gracemap
WorkingDirectory=/srv/gracemap
EnvironmentFile=/etc/gracemap.env
ExecStart=/usr/local/bin/node --max-old-space-size=144 server.cjs $task
ReadWritePaths=/var/lib/gracemap /srv/gracemap/web"
  case "$task" in
    serve) type=simple; run="$run
Restart=on-failure
RestartSec=3";;
    publish) schedule='*-*-* *:03:00';;
    probe) schedule='*-*-* *:0/5:00';;
    backup) schedule='*-*-* 19:30:00 UTC'; run='ExecStart=/usr/local/sbin/gracemap-backup
ReadWritePaths=/var/lib/gracemap /var/backups/gracemap';;
  esac
  cat >"/etc/systemd/system/gracemap-$task.service" <<EOF
[Unit]
Description=GraceMap $task
After=network-online.target
[Service]
Type=$type
$run
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
NoNewPrivileges=true
UMask=0027
MemoryMax=240M
TimeoutStartSec=280s
[Install]
WantedBy=multi-user.target
EOF
  if [ "$task" != serve ]; then
  cat >"/etc/systemd/system/gracemap-$task.timer" <<EOF
[Unit]
Description=GraceMap $task schedule
[Timer]
OnCalendar=$schedule
Persistent=true
[Install]
WantedBy=timers.target
EOF
  fi
done
install -d -m700 /var/backups/gracemap
test -e /etc/gracemap.env || ln -s /etc/gracemap-test.env /etc/gracemap.env
install -d /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nnginx -t && systemctl reload nginx\n' >/etc/letsencrypt/renewal-hooks/deploy/nginx
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/nginx
systemctl daemon-reload
systemctl enable --now gracemap-serve.service gracemap-publish.timer gracemap-backup.timer
systemctl start gracemap-backup.service
install -m644 hk.conf /etc/nginx/sites-available/gracemap
nginx -t && systemctl reload nginx
systemctl is-active gracemap-serve
systemctl list-timers 'gracemap*' --no-pager
