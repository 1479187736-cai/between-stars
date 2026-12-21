#!/usr/bin/env bash
set -euo pipefail

app=/opt/between-stars
service=between-stars
if [[ $EUID -ne 0 ]]; then
  echo '请在服务器上以 root 执行。' >&2
  exit 1
fi
cd "$app"

exec 9>/run/lock/between-stars-hasdata-deploy.lock
flock -n 9 || { echo 'HasData 部署已在运行。' >&2; exit 1; }
node -e 'require("node:sqlite")'
test -s .next/BUILD_ID
systemctl is-active --quiet "$service"
curl --fail --silent --show-error --max-time 5 http://127.0.0.1:3000/api/health
printf '\n'

work=$(mktemp -d /opt/between-stars-hasdata-v2.XXXXXX)
stage="$work/stage"
patch="$work/hasdata.patch"
patched=0
switching=0

cleanup() {
  local result=$?
  trap - EXIT HUP INT TERM
  if (( result == 0 )); then
    rm -rf -- "$work"
    return
  fi
  set +e
  if [[ -d "$work/previous-build" ]]; then
    systemctl stop "$service"
    if [[ -e .next ]]; then mv -- .next "$work/failed-build"; fi
    mv -- "$work/previous-build" .next
  fi
  if (( patched )); then git apply -R "$patch"; fi
  if (( switching )); then
    systemctl start "$service"
    printf '切换失败，已尝试恢复原构建。\n' >&2
  else
    printf '预构建失败，线上服务未停止。\n' >&2
  fi
  printf '部署诊断目录：%s\n' "$work" >&2
  exit "$result"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

cat > "$patch" <<'HASDATA_PATCH'
diff --git a/.env.example b/.env.example
index b3986d0..38a9d0f 100644
--- a/.env.example
+++ b/.env.example
@@ -42,6 +42,9 @@ ANALYTICS_COUNTRY_DB=
 ANALYTICS_CLIENT_IP_HEADER=
 
 # Optional daily video analytics. See the README for authorization and setup.
+# Set both of these to monitor a public Instagram account through HasData.
+INSTAGRAM_PUBLIC_HANDLE=
+HASDATA_API_KEY=
 INSTAGRAM_USER_ID=
 INSTAGRAM_ACCESS_TOKEN=
 INSTAGRAM_API_VERSION=v24.0
diff --git a/README.md b/README.md
index 67ea0fb..bf6ec64 100644
--- a/README.md
+++ b/README.md
@@ -112,11 +112,12 @@ Refunds are not executed in the console. Use the Waffo dashboard, then the webho
 
 **自动同步**
 
-1. Instagram 使用 [Meta Instagram API with Instagram Login](https://www.postman.com/meta/instagram/overview)。用已授权的专业账号（商业或创作者）取得账号 ID 和新签发的长期用户令牌，授权 `instagram_business_basic` 和 `instagram_business_manage_insights`。在服务器 `.env` 配置 `INSTAGRAM_USER_ID` 和 `INSTAGRAM_ACCESS_TOKEN`。默认 Graph 版本为 `v24.0`，可通过 `INSTAGRAM_API_VERSION` 调整。
+1. 监控公开 Instagram 账号时，在服务器 `.env` 填入 `INSTAGRAM_PUBLIC_HANDLE`（例如 `donnetta2155321`）和 [HasData](https://docs.hasdata.com/apis/instagram/reels) 的 `HASDATA_API_KEY`。每次同步请求一页，最多 12 条 Reel，记录累计播放、点赞和评论。两项同时配置时，Instagram 同步优先使用 HasData。
+   已授权的专业账号也可以使用 [Meta Instagram API with Instagram Login](https://www.postman.com/meta/instagram/overview)。在服务器 `.env` 配置 `INSTAGRAM_USER_ID` 和新签发的长期令牌 `INSTAGRAM_ACCESS_TOKEN`，令牌需要 `instagram_business_basic` 和 `instagram_business_manage_insights` 权限。默认 Graph 版本为 `v24.0`，可通过 `INSTAGRAM_API_VERSION` 调整。
 2. TikTok 使用 [Display API](https://developers.tiktok.com/doc/display-api-get-started/) 的 `video.list` 授权。取得账号的刷新令牌后在服务器 `.env` 配置 `TIKTOK_CLIENT_KEY`、`TIKTOK_CLIENT_SECRET` 和 `TIKTOK_REFRESH_TOKEN`。同步会保存轮换后的令牌。
 3. 在服务器运行 `npm run social:sync` 并在后台确认首次结果。Ubuntu 安装脚本启用 `between-stars-social.timer` 每天北京时间 09:15 采集。已有部署可把该脚本中的两个 systemd 单元部署到 `/etc/systemd/system/`，然后运行 `systemctl daemon-reload` 和 `systemctl enable --now between-stars-social.timer`。
 
-每次同步最多读取 Instagram 最近 125 条媒体中属于视频的帖子，以及 TikTok 最近 100 条公开视频。授权可用的指标按日保留快照，历史增量从第二个采集日开始显示。Instagram 提供播放量和触达人数，TikTok Display API 提供播放次数。轮换令牌保存在服务器 SQLite，数据库和备份应限制为仅服务运维用户可读。
+Meta Instagram API 每次最多读取最近 125 条媒体中属于视频的帖子，可以采集触达人数。TikTok Display API 每次最多读取最近 100 条公开视频。指标按日保留快照，历史增量从第二个采集日开始显示。轮换令牌保存在服务器 SQLite，数据库和备份应限制为仅服务运维用户可读。
 
 ### Uptime and delivery alerts
 
diff --git a/app/admin/(dashboard)/videos/page.tsx b/app/admin/(dashboard)/videos/page.tsx
index fba2f67..6b2bbc7 100644
--- a/app/admin/(dashboard)/videos/page.tsx
+++ b/app/admin/(dashboard)/videos/page.tsx
@@ -2,7 +2,7 @@ import { PromotionLink } from "@/components/admin/PromotionLink";
 import { adminTime } from "@/lib/admin-display";
 import { appUrl } from "@/lib/config";
 import { promotionLink, SOCIAL_NAMES, SOCIAL_PLATFORMS } from "@/lib/social";
-import { socialConfigured } from "@/lib/social-sync";
+import { instagramPublicHandle, socialConfigured } from "@/lib/social-sync";
 import { socialPosts, socialSyncStates } from "@/lib/store";
 import { saveVideoAction } from "../../actions";
 
@@ -44,12 +44,14 @@ export default async function AdminVideosPage({ searchParams }: {
         {SOCIAL_PLATFORMS.map((platform) => {
           const state = states.find((entry) => entry.platform === platform);
           const connected = socialConfigured(platform);
+          const publicHandle = platform === "instagram" ? instagramPublicHandle() : "";
           return (
             <section key={platform} className="min-w-0 border border-ink/10 bg-paper p-4 sm:p-5">
               <div className="flex flex-wrap items-center justify-between gap-3">
                 <h2 className="text-lg font-semibold">{SOCIAL_NAMES[platform]}</h2>
-                <span className="border border-ink/15 px-2 py-1 text-xs text-muted">{connected ? "已配置授权" : "待配置授权"}</span>
+                <span className="border border-ink/15 px-2 py-1 text-xs text-muted">{connected ? "已配置同步" : "待配置同步"}</span>
               </div>
+              {publicHandle ? <p className="mt-2 text-xs text-muted">HasData · @{publicHandle}</p> : null}
               <p className="mt-3 text-sm text-muted">
                 {!connected ? "可先手动登记视频和数据。"
                   : !state ? "等待第一次数据同步。"
@@ -107,7 +109,7 @@ export default async function AdminVideosPage({ searchParams }: {
                                 {[sample.views, sample.reach, sample.likes, sample.comments, sample.shares].map((value, index) =>
                                   <td key={index} className="px-2 py-2">{metric(value)}</td>
                                 )}
-                                <td className="px-2 py-2">{sample.origin === "manual" ? "手动录入" : "平台接口"}</td>
+                                <td className="px-2 py-2">{sample.origin === "manual" ? "手动录入" : "自动同步"}</td>
                               </tr>
                             ))}
                           </tbody>
diff --git a/deploy/ubuntu-setup.sh b/deploy/ubuntu-setup.sh
index 6b2f262..b38c30d 100755
--- a/deploy/ubuntu-setup.sh
+++ b/deploy/ubuntu-setup.sh
@@ -71,6 +71,8 @@ VISITOR_RETENTION_DAYS=${VISITOR_RETENTION_DAYS:-30}
 ANALYTICS_COUNTRY_HEADER=${ANALYTICS_COUNTRY_HEADER:-}
 ANALYTICS_COUNTRY_DB=${ANALYTICS_COUNTRY_DB:-}
 ANALYTICS_CLIENT_IP_HEADER=${ANALYTICS_CLIENT_IP_HEADER:-X-Visitor-IP}
+INSTAGRAM_PUBLIC_HANDLE=${INSTAGRAM_PUBLIC_HANDLE:-}
+HASDATA_API_KEY=${HASDATA_API_KEY:-}
 INSTAGRAM_USER_ID=${INSTAGRAM_USER_ID:-}
 INSTAGRAM_ACCESS_TOKEN=${INSTAGRAM_ACCESS_TOKEN:-}
 INSTAGRAM_API_VERSION=${INSTAGRAM_API_VERSION:-v24.0}
diff --git a/lib/social-sync.ts b/lib/social-sync.ts
index 7fa318e..b5cf22b 100644
--- a/lib/social-sync.ts
+++ b/lib/social-sync.ts
@@ -6,15 +6,21 @@ function required(name: string) {
   return process.env[name]?.trim() ?? "";
 }
 
+export function instagramPublicHandle() {
+  return required("HASDATA_API_KEY") ? required("INSTAGRAM_PUBLIC_HANDLE").replace(/^@/, "") : "";
+}
+
 export function socialConfigured(platform: SocialPlatform) {
-  if (platform === "instagram") return Boolean(required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID"));
+  if (platform === "instagram") {
+    return Boolean(instagramPublicHandle() || (required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID")));
+  }
   return Boolean(
     required("TIKTOK_CLIENT_KEY") && required("TIKTOK_CLIENT_SECRET") && required("TIKTOK_REFRESH_TOKEN"),
   );
 }
 
-async function json(url: URL, options: RequestInit = {}) {
-  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(15_000), cache: "no-store" });
+async function json(url: URL, options: RequestInit = {}, timeoutMs = 15_000) {
+  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
   if (!response.ok) throw new Error("platform request failed");
   return response.json();
 }
@@ -23,7 +29,8 @@ function count(value: unknown) {
   return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
 }
 
-function iso(value: string | number) {
+function iso(value: unknown) {
+  if (typeof value !== "string" && typeof value !== "number") return null;
   const date = new Date(typeof value === "number" ? value * 1000 : value);
   return Number.isFinite(date.getTime()) ? date.toISOString() : null;
 }
@@ -84,7 +91,41 @@ type InstagramMedia = {
   comments_count?: number;
 };
 
+async function syncPublicInstagram(handle: string) {
+  if (!/^[a-z0-9._]{1,30}$/i.test(handle)) throw new Error("invalid public Instagram handle");
+
+  const url = new URL("https://api.hasdata.com/scrape/instagram/reels");
+  url.search = new URLSearchParams({ handle, limit: "12" }).toString();
+  const result = await json(url, { headers: { "x-api-key": required("HASDATA_API_KEY") } }, 60_000);
+  if (!Array.isArray(result?.reels)) throw new Error("public Instagram reels unavailable");
+
+  let total = 0;
+  let missing = 0;
+  for (const reel of result.reels) {
+    const link = socialPostLink(reel?.url, "instagram");
+    const publishedAt = iso(reel?.timestamp);
+    if (!link || !publishedAt) {
+      missing++;
+      continue;
+    }
+    const views = count(reel.playsCount);
+    saveSocialPost({
+      ...link, platform: "instagram", publishedAt,
+      caption: typeof reel.caption === "string" ? reel.caption : "",
+      campaign: videoCampaign("instagram", link.id),
+    }, {
+      views, reach: null, likes: count(reel.likesCount), comments: count(reel.commentsCount), shares: null,
+    }, "api");
+    if (views === null) missing++;
+    total++;
+  }
+  return { total, missing };
+}
+
 async function syncInstagram() {
+  const publicHandle = instagramPublicHandle();
+  if (publicHandle) return syncPublicInstagram(publicHandle);
+
   const token = await instagramToken();
   const version = required("INSTAGRAM_API_VERSION") || "v24.0";
   const user = required("INSTAGRAM_USER_ID");
HASDATA_PATCH

needs_patch=1
if git apply -R --check "$patch" >/dev/null 2>&1; then
  needs_patch=0
else
  git apply --check "$patch"
fi

mkdir "$stage"
tar --exclude='./.git' --exclude='./.next*' --exclude='./.data' \
  --exclude='./node_modules' --exclude='./.hasdata-deploy.*' -cf - . | tar -xf - -C "$stage"
cp -a --reflink=auto "$app/node_modules" "$stage/node_modules"
if (( needs_patch )); then
  (cd "$stage" && git apply "$patch")
fi

printf '正在独立目录构建，网站继续运行。\n'
(cd "$stage" && DATABASE_PATH="$work/build.db" npm run build)
test -s "$stage/.next/BUILD_ID"

if (( needs_patch )); then
  git apply "$patch"
  patched=1
fi
switching=1
systemctl stop "$service"
mv -- .next "$work/previous-build"
mv -- "$stage/.next" .next
systemctl start "$service"

for attempt in {1..20}; do
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/api/health; then
    printf '\nHasData 已部署。\n'
    exit 0
  fi
  sleep 1
done
journalctl -u "$service" -n 15 --no-pager
exit 1
