#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

cd /opt/between-stars
site=between-stars.service
timer=between-stars-social.timer
[[ $EUID -eq 0 ]]
exec 9>/run/lock/between-stars-deploy.lock
flock -n 9
systemctl is-active --quiet "$site"
systemctl cat "$timer" >/dev/null
test -s .next/BUILD_ID

release=$(git rev-parse --verify "${1:-FETCH_HEAD}^{commit}")
base=63f6d790536aa4cf0b0ff3089f689dc2351dd521
files=(app/admin/actions.ts 'app/admin/(dashboard)/videos/page.tsx' components/admin/SyncSocialButton.tsx lib/social-dashboard.ts lib/social-sync.ts)
work=$(mktemp -d /opt/between-stars-social.XXXXXXXX)
stage="$work/stage"
switching=0
completed=0
cleanup() {
  local status=$?
  trap - EXIT HUP INT TERM
  if (( switching && ! completed )); then
    set +e
    systemctl stop "$site"
    for file in "${files[@]}"; do
      if [[ -f "$work/original/$file" ]]; then
        cp -a -- "$work/original/$file" "$file"
      else
        rm -f -- "$file"
      fi
    done
    if [[ -d "$work/previous-build" ]]; then
      if [[ -e .next ]]; then mv -- .next "$work/failed-build"; fi
      mv -- "$work/previous-build" .next
    fi
    if [[ -f "$work/previous.env" ]]; then cp -a -- "$work/previous.env" .env; fi
    systemctl start "$site"
  fi
  if (( status == 0 )); then
    rm -rf -- "$work"
  else
    printf '部署未完成，诊断目录：%s\n' "$work" >&2
  fi
  exit "$status"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

mkdir -p "$stage"
tar --exclude='./.git' --exclude='./.next*' --exclude='./.data' --exclude='./node_modules' -cf - . | tar -xf - -C "$stage"
cp -a --reflink=auto node_modules "$stage/node_modules"

for file in "${files[@]}"; do
  mkdir -p "$work/original/$(dirname "$file")" "$stage/$(dirname "$file")"
  git show "$release:$file" > "$work/release-file"
  if [[ -f "$file" ]]; then
    cp -a -- "$file" "$work/original/$file"
    if [[ "$file" == lib/social-sync.ts && $(git hash-object "$file") == 3fcec57089a1407c937097e795ec714902a07430 ]]; then
      # The earlier TikTok-only deployment added the same adapter next to the changed entry point.
      cp -- "$work/release-file" "$stage/$file"
    elif git show "$base:$file" > "$work/base-file" 2>/dev/null; then
      if ! git merge-file -p "$file" "$work/base-file" "$work/release-file" > "$stage/$file"; then
        printf '无法自动合并 %s，线上服务继续运行。\n' "$file" >&2
        exit 1
      fi
    elif ! cmp -s "$file" "$work/release-file"; then
      printf '服务器已有不同的 %s，线上服务继续运行。\n' "$file" >&2
      exit 1
    fi
  else
    cp -- "$work/release-file" "$stage/$file"
  fi
done

if node --env-file=.env -e 'process.exit(process.env.HASDATA_API_KEY && !process.env.TIKTOK_PUBLIC_HANDLE?.trim() ? 0 : 1)'; then
  cp -a -- .env "$work/previous.env"
  cp -a -- .env "$work/next.env"
  printf '\nTIKTOK_PUBLIC_HANDLE=betweenus2988\n' >> "$work/next.env"
fi

printf '正在独立目录构建，网站继续运行。\n'
(cd "$stage" && DATABASE_PATH="$work/build.db" npm run build)
test -s "$stage/.next/BUILD_ID"

switching=1
systemctl stop "$site"
mv -- .next "$work/previous-build"
for file in "${files[@]}"; do
  mkdir -p "$(dirname "$file")"
  cp -- "$stage/$file" "$file"
done
if [[ -f "$work/next.env" ]]; then mv -- "$work/next.env" .env; fi
mv -- "$stage/.next" .next
systemctl start "$site"

for attempt in {1..20}; do
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/api/health; then
    printf '\n'
    completed=1
    break
  fi
  sleep 1
done
(( completed )) || exit 1

install -d -m 0755 "/etc/systemd/system/$timer.d"
cat > "/etc/systemd/system/$timer.d/10-beijing-schedule.conf" <<'TIMER'
[Timer]
OnCalendar=
OnCalendar=*-*-* 10:00:00 Asia/Shanghai
AccuracySec=1s
TIMER
systemctl daemon-reload
systemctl enable "$timer"
systemctl restart "$timer"
systemctl list-timers "$timer" --no-pager
printf '视频采集按钮已部署，自动采集已改为北京时间每天 10:00。\n'
