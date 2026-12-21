#!/usr/bin/env bash
set -euo pipefail

app=/opt/between-stars
sync_unit=between-stars-social.service
timer_unit=between-stars-social.timer

if [[ $EUID -ne 0 ]]; then
  echo '请用 sudo bash 执行此脚本。' >&2
  exit 1
fi
cd "$app"
test -f .env
grep -Fq 'syncPublicInstagram' lib/social-sync.ts || {
  echo '请先执行 HasData 部署脚本。' >&2
  exit 1
}
node -e 'require("node:sqlite")'

IFS= read -rs -p 'HasData API Key: ' key </dev/tty
printf '\n'
if [[ ! "$key" =~ ^hd_[[:alnum:]]+$ ]]; then
  echo 'Key 格式不对，请从 HasData 的 API Keys 页面复制后重试。' >&2
  exit 1
fi

umask 077
env_tmp=$(mktemp .env.hasdata.XXXXXX)
trap 'rm -f -- "$env_tmp"' EXIT
sed -E '/^[[:space:]]*(export[[:space:]]+)?(INSTAGRAM_PUBLIC_HANDLE|TIKTOK_PUBLIC_HANDLE|HASDATA_API_KEY)[[:space:]]*=/d' .env > "$env_tmp"
printf '\nINSTAGRAM_PUBLIC_HANDLE=donnetta2155321\nTIKTOK_PUBLIC_HANDLE=betweenus2988\nHASDATA_API_KEY=%s\n' "$key" >> "$env_tmp"
unset key
chown --reference=.env "$env_tmp"
mv -- "$env_tmp" .env
trap - EXIT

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

# Read the same production settings as the web service.
install -d -m 0755 "/etc/systemd/system/$sync_unit.d"
cat > "/etc/systemd/system/$sync_unit.d/hasdata-env.conf" <<'UNIT'
[Service]
EnvironmentFile=/opt/between-stars/.env
UNIT
systemctl daemon-reload
systemctl restart between-stars

if ! systemctl start "$sync_unit"; then
  journalctl -u "$sync_unit" -n 20 --no-pager -o cat
  exit 1
fi
journalctl -u "$sync_unit" -n 12 --no-pager -o cat
systemctl enable --now "$timer_unit"
systemctl list-timers "$timer_unit" --no-pager
