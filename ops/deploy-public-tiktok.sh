#!/usr/bin/env bash
set -euo pipefail

app=/opt/between-stars
service=between-stars
if [[ $EUID -ne 0 ]]; then
  echo '请在服务器上以 root 执行。' >&2
  exit 1
fi
cd "$app"

exec 9>/run/lock/between-stars-public-tiktok.lock
flock -n 9 || { echo 'TikTok 部署已在运行。' >&2; exit 1; }
node -e 'require("node:sqlite")'
test -s .next/BUILD_ID
systemctl is-active --quiet "$service"
curl --fail --silent --show-error --max-time 5 http://127.0.0.1:3000/api/health
printf '\n'

work=$(mktemp -d /opt/between-stars-public-tiktok.XXXXXX)
stage="$work/stage"
switched=0

rollback() {
  local result=$?
  trap - EXIT HUP INT TERM
  if (( result == 0 )); then
    rm -rf -- "$work"
    return
  fi
  set +e
  if (( switched )); then
    systemctl stop "$service"
    cp -a -- "$work/social-sync.ts" lib/social-sync.ts
    cp -a -- "$work/social-dashboard.ts" lib/social-dashboard.ts
    if [[ -e "$work/previous-build" ]]; then
      rm -rf -- .next
      mv -- "$work/previous-build" .next
    fi
    systemctl start "$service"
    printf '切换失败，已尝试恢复原代码和构建。\n' >&2
  else
    printf '预构建失败，线上服务未停止。\n' >&2
  fi
  printf '部署诊断目录：%s\n' "$work" >&2
  exit "$result"
}
trap rollback EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

mkdir "$stage"
tar --exclude='./.git' --exclude='./.next*' --exclude='./.data' +  --exclude='./node_modules' --exclude='./.hasdata-deploy.*' +  --exclude='./.hasdata-tiktok.*' -cf - . | tar -xf - -C "$stage"
cp -a --reflink=auto "$app/node_modules" "$stage/node_modules"

python3 - "$stage" <<'PY'
from pathlib import Path
import sys

root = Path(sys.argv[1])

def replace_once(path, old, new):
    source = path.read_text()
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"Expected one insertion point in {path}, found {count}")
    path.write_text(source.replace(old, new, 1))

sync_path = root / "lib/social-sync.ts"
sync = sync_path.read_text()
if "export function tiktokPublicHandle()" not in sync:
    replace_once(
        sync_path,
        'export function instagramPublicHandle() {\n'
        '  return required("HASDATA_API_KEY") ? required("INSTAGRAM_PUBLIC_HANDLE").replace(/^@/, "") : "";\n'
        '}\n',
        'export function instagramPublicHandle() {\n'
        '  return required("HASDATA_API_KEY") ? required("INSTAGRAM_PUBLIC_HANDLE").replace(/^@/, "") : "";\n'
        '}\n\n'
        'export function tiktokPublicHandle() {\n'
        '  return required("HASDATA_API_KEY") ? required("TIKTOK_PUBLIC_HANDLE").replace(/^@/, "") : "";\n'
        '}\n',
    )
    replace_once(
        sync_path,
        '  if (platform === "instagram") {\n'
        '    return Boolean(instagramPublicHandle() || (required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID")));\n'
        '  }\n'
        '  return Boolean(',
        '  if (platform === "instagram") {\n'
        '    return Boolean(instagramPublicHandle() || (required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID")));\n'
        '  }\n'
        '  if (tiktokPublicHandle()) return true;\n'
        '  return Boolean(',
    )
    replace_once(
        sync_path,
        'async function syncTikTok() {\n  const token = await tiktokToken();',
        'async function syncTikTok() {\n'
        '  const publicHandle = tiktokPublicHandle();\n'
        '  if (publicHandle) return syncPublicTikTok(publicHandle);\n\n'
        '  const token = await tiktokToken();',
    )
    replace_once(
        sync_path,
        'export async function syncSocial() {',
        '''async function syncPublicTikTok(handle: string) {
  if (!/^[a-z0-9._]{1,24}$/i.test(handle)) throw new PlatformError("configuration");
  const url = new URL("https://api.hasdata.com/scrape/tiktok/posts");
  url.search = new URLSearchParams({ handle }).toString();
  const result = await json(url, { headers: { "x-api-key": required("HASDATA_API_KEY") } }, 60_000);
  if (!Array.isArray(result?.posts)) throw new PlatformError("response");

  let total = 0;
  let missing = 0;
  for (const video of result.posts.filter((post: { mediaType?: string }) => post.mediaType === "video")) {
    const link = socialPostLink(video?.url, "tiktok");
    const publishedAt = iso(video?.createTime);
    if (!link || !publishedAt || (video.author?.username && video.author.username.toLowerCase() !== handle.toLowerCase())) {
      missing++;
      continue;
    }
    const views = count(video.plays);
    saveSocialPost({
      ...link, platform: "tiktok", publishedAt,
      caption: typeof video.description === "string" ? video.description : "",
      campaign: videoCampaign("tiktok", link.id),
    }, {
      views, reach: null, likes: count(video.likes), comments: count(video.comments), shares: count(video.shares),
    });
    if (views === null) missing++;
    total++;
  }
  return { total, missing };
}

export async function syncSocial() {''',
    )

dashboard_path = root / "lib/social-dashboard.ts"
dashboard = dashboard_path.read_text()
if "tiktokPublicHandle" not in dashboard:
    replace_once(
        dashboard_path,
        'import { instagramPublicHandle, socialConfigured } from "./social-sync";',
        'import { instagramPublicHandle, socialConfigured, tiktokPublicHandle } from "./social-sync";',
    )
    replace_once(
        dashboard_path,
        '    const handle = platform === "instagram" ? instagramPublicHandle() : "";',
        '    const handle = platform === "instagram" ? instagramPublicHandle() : tiktokPublicHandle();',
    )
PY

(cd "$stage" && DATABASE_PATH="$work/build.db" npm run build)
test -s "$stage/.next/BUILD_ID"
cp -a -- lib/social-sync.ts "$work/social-sync.ts"
cp -a -- lib/social-dashboard.ts "$work/social-dashboard.ts"

systemctl stop "$service"
switched=1
mv -- .next "$work/previous-build"
cp -a -- "$stage/lib/social-sync.ts" lib/social-sync.ts
cp -a -- "$stage/lib/social-dashboard.ts" lib/social-dashboard.ts
mv -- "$stage/.next" .next
systemctl start "$service"

for attempt in {1..20}; do
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/api/health; then
    printf '\nTikTok 代码已部署。\n'
    exit 0
  fi
  sleep 1
done
journalctl -u "$service" -n 15 --no-pager
exit 1
