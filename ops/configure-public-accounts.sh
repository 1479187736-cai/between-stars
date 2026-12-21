#!/usr/bin/env bash
set -euo pipefail

app=/opt/between-stars
service=between-stars
sync_unit=between-stars-social.service
timer_unit=between-stars-social.timer

if [[ $EUID -ne 0 ]]; then
  echo '请在服务器上以 root 执行。' >&2
  exit 1
fi
cd "$app"
test -f .env
grep -Fq 'syncPublicTikTok' lib/social-sync.ts || {
  echo '请先执行 TikTok 代码部署脚本。' >&2
  exit 1
}
if ! grep -Eq '^HASDATA_API_KEY=hd_[[:alnum:]]+$' .env; then
  echo '服务器 .env 中没有有效的 HasData API Key。' >&2
  exit 1
fi
node -e 'require("node:sqlite")'

umask 077
env_tmp=$(mktemp .env.accounts.XXXXXX)
trap 'rm -f -- "$env_tmp"' EXIT
sed -E '/^[[:space:]]*(export[[:space:]]+)?(INSTAGRAM_PUBLIC_HANDLE|TIKTOK_PUBLIC_HANDLE)=/d' .env > "$env_tmp"
printf '%s\n' '' 'INSTAGRAM_PUBLIC_HANDLE=donnetta2155321' 'TIKTOK_PUBLIC_HANDLE=betweenus2988' >> "$env_tmp"
chown --reference=.env "$env_tmp"
mv -- "$env_tmp" .env
trap - EXIT

sync_result=0
npm run social:sync || sync_result=$?

systemctl restart "$service"
ready=0
for attempt in {1..20}; do
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/api/health >/dev/null; then
    ready=1
    break
  fi
  sleep 1
done
if (( ! ready )); then
  journalctl -u "$service" -n 20 --no-pager -o cat
  exit 1
fi

if ! systemctl cat "$sync_unit" >/dev/null 2>&1; then
  cat > "/etc/systemd/system/$sync_unit" <<'UNIT'
[Unit]
Description=Between Stars video analytics
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
WorkingDirectory=/opt/between-stars
ExecStart=/usr/bin/npm run social:sync
UMask=0077
UNIT
fi
if ! systemctl cat "$timer_unit" >/dev/null 2>&1; then
  cat > "/etc/systemd/system/$timer_unit" <<'UNIT'
[Unit]
Description=Collect daily Between Stars video statistics

[Timer]
OnCalendar=*-*-* 09:15:00 Asia/Shanghai
Persistent=true

[Install]
WantedBy=timers.target
UNIT
fi
systemctl daemon-reload
systemctl enable --now "$timer_unit"
systemctl is-active "$service"
journalctl -u "$sync_unit" -n 8 --no-pager -o cat
systemctl list-timers "$timer_unit" --no-pager
exit "$sync_result"
