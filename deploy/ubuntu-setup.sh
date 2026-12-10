#!/usr/bin/env bash
# One-time setup for Ubuntu 22.04/24.04 to run the Between Stars site.
# Assumes the repository is already cloned into $APP_DIR.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/between-stars}"
DATA_DIR="${DATA_DIR:-/var/lib/between-stars}"
SERVICE="between-stars"

if [ ! -d "$APP_DIR/.git" ]; then
  echo "Clone the repository into $APP_DIR first, then re-run this script."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl ca-certificates git sqlite3 caddy

if ! command -v node >/dev/null || [ "$(node -v | cut -c2- | cut -d. -f1)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi

mkdir -p "$DATA_DIR"

PUBLIC_IP="$(curl -fsS https://api.ipify.org)"
APP_URL="${APP_URL:-https://${PUBLIC_IP}.sslip.io}"
SUPPORT_EMAIL="${SUPPORT_EMAIL:-hello@example.com}"

cat > "$APP_DIR/.env" <<EOF
NODE_ENV=production
DATABASE_PATH=$DATA_DIR/between-stars.db
NEXT_PUBLIC_APP_URL=$APP_URL
SUPPORT_EMAIL=$SUPPORT_EMAIL
EOF

cd "$APP_DIR"
npm ci
npm run build

cat > "/etc/systemd/system/$SERVICE.service" <<EOF
[Unit]
Description=Between Stars (Next.js)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=$APP_DIR
EnvironmentFile=$APP_DIR/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now "$SERVICE"
systemctl restart "$SERVICE"

cat > /etc/caddy/Caddyfile <<EOF
$APP_URL {
  encode gzip
  reverse_proxy 127.0.0.1:3000
}
EOF

systemctl enable --now caddy
systemctl reload caddy || systemctl restart caddy

cat > /etc/cron.d/between-stars-backup <<EOF
0 3 * * * root mkdir -p /var/backups/between-stars && sqlite3 $DATA_DIR/between-stars.db ".backup '/var/backups/between-stars/\$(date +\%F).db'" && find /var/backups/between-stars -type f -mtime +14 -delete
EOF

echo "Setup complete."
echo "URL: $APP_URL"
echo "Logs: journalctl -u $SERVICE -f"
