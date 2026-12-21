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
index b3986d0..f922932 100644
--- a/.env.example
+++ b/.env.example
@@ -42,6 +42,10 @@ ANALYTICS_COUNTRY_DB=
 ANALYTICS_CLIENT_IP_HEADER=
 
 # Optional daily video analytics. See the README for authorization and setup.
+# Set both of these to monitor a public Instagram account through HasData.
+INSTAGRAM_PUBLIC_HANDLE=
+HASDATA_API_KEY=
+TIKTOK_PUBLIC_HANDLE=
 INSTAGRAM_USER_ID=
 INSTAGRAM_ACCESS_TOKEN=
 INSTAGRAM_API_VERSION=v24.0
diff --git a/README.md b/README.md
index 67ea0fb..f69d372 100644
--- a/README.md
+++ b/README.md
@@ -108,15 +108,17 @@ Refunds are not executed in the console. Use the Waffo dashboard, then the webho
 
 - 通过 Cloudflare 代理时，开启 IP Geolocation 并设置 `ANALYTICS_COUNTRY_HEADER=CF-IPCountry`。只有可信代理可访问应用源站时才启用此选项。
 - 现有 Caddy 直接反代可以使用 [DB-IP Country Lite](https://db-ip.com/db/lite.php) 的 MMDB 文件。把解压的文件放到服务器，将绝对路径配置为 `ANALYTICS_COUNTRY_DB`。在 Caddy 的 `reverse_proxy` 块内添加 `header_up X-Visitor-IP {remote_host}`，将 Next.js 端口限制在本机，并设置 `ANALYTICS_CLIENT_IP_HEADER=X-Visitor-IP`。这个 Caddy 示例适用于直接面向访客的部署。国家查询在本机完成，统计表只存国家代码。更新 MMDB 后重启应用。
-- `/admin/videos` 支持登记已经发布的视频、补录当天数据、复制每条视频或账号主页的 UTM 推广链接。只有实际用了对应链接的访问才能归到具体视频。平台没有传递来源时，后台会显示“直接访问或来源未传递”。
+- `/admin/videos` 展示自动扫描结果和每条视频最近 14 次按日快照，保留历史补录和原推广标记。主页与单条视频都能复制带 UTM 的首页、生日主题、月相、人格、星座、合盘或样例链接。按北京时间每日首访的平台和推广标记统计访问、开始体验、查看结果和点击付款。按视频专属链接、主页链接和其他来源拆分转化，体验率为开始体验的访客记录数除以到站记录数。同一访客当日使用多个工具只计一次。共用标记或仅有平台来源的访问无法分配到单条视频。后台按默认每日 09:15 计划在 09:45 后提示缺失的扫描，实际运行记录可用 `journalctl -u between-stars-social` 核对。
 
 **自动同步**
 
-1. Instagram 使用 [Meta Instagram API with Instagram Login](https://www.postman.com/meta/instagram/overview)。用已授权的专业账号（商业或创作者）取得账号 ID 和新签发的长期用户令牌，授权 `instagram_business_basic` 和 `instagram_business_manage_insights`。在服务器 `.env` 配置 `INSTAGRAM_USER_ID` 和 `INSTAGRAM_ACCESS_TOKEN`。默认 Graph 版本为 `v24.0`，可通过 `INSTAGRAM_API_VERSION` 调整。
-2. TikTok 使用 [Display API](https://developers.tiktok.com/doc/display-api-get-started/) 的 `video.list` 授权。取得账号的刷新令牌后在服务器 `.env` 配置 `TIKTOK_CLIENT_KEY`、`TIKTOK_CLIENT_SECRET` 和 `TIKTOK_REFRESH_TOKEN`。同步会保存轮换后的令牌。
-3. 在服务器运行 `npm run social:sync` 并在后台确认首次结果。Ubuntu 安装脚本启用 `between-stars-social.timer` 每天北京时间 09:15 采集。已有部署可把该脚本中的两个 systemd 单元部署到 `/etc/systemd/system/`，然后运行 `systemctl daemon-reload` 和 `systemctl enable --now between-stars-social.timer`。
+1. 监控公开 Instagram 账号时，在服务器 `.env` 填入 `INSTAGRAM_PUBLIC_HANDLE`（例如 `donnetta2155321`）和 [HasData](https://docs.hasdata.com/apis/instagram/reels) 的 `HASDATA_API_KEY`。每次同步请求一页，最多 12 条 Reel，记录累计播放、点赞和评论。两项同时配置时，Instagram 同步优先使用 HasData。
+   已授权的专业账号也可以使用 [Meta Instagram API with Instagram Login](https://www.postman.com/meta/instagram/overview)。在服务器 `.env` 配置 `INSTAGRAM_USER_ID` 和新签发的长期令牌 `INSTAGRAM_ACCESS_TOKEN`，令牌需要 `instagram_business_basic` 和 `instagram_business_manage_insights` 权限。默认 Graph 版本为 `v24.0`，可通过 `INSTAGRAM_API_VERSION` 调整。
+2. 监控公开 TikTok 账号时，在服务器 `.env` 配置 `TIKTOK_PUBLIC_HANDLE`。与 Instagram 共用 HasData 的 `HASDATA_API_KEY`，使用 [TikTok Posts API](https://hasdata.com/apis/tiktok-scraper-api) 每次读取一页，采集累计播放、点赞、评论和分享。账号需要公开。
+3. TikTok 账号本人授权时，也可以使用 [Display API](https://developers.tiktok.com/doc/display-api-get-started/) 的 `video.list`，并配置 `TIKTOK_CLIENT_KEY`、`TIKTOK_CLIENT_SECRET` 和 `TIKTOK_REFRESH_TOKEN`。公开主页和官方接口同时配置时，公开主页优先。
+4. 在服务器运行 `npm run social:sync` 并在后台确认首次结果。Ubuntu 安装脚本启用 `between-stars-social.timer` 每天北京时间 09:15 采集。已有部署可把该脚本中的两个 systemd 单元部署到 `/etc/systemd/system/`，然后运行 `systemctl daemon-reload` 和 `systemctl enable --now between-stars-social.timer`。
 
-每次同步最多读取 Instagram 最近 125 条媒体中属于视频的帖子，以及 TikTok 最近 100 条公开视频。授权可用的指标按日保留快照，历史增量从第二个采集日开始显示。Instagram 提供播放量和触达人数，TikTok Display API 提供播放次数。轮换令牌保存在服务器 SQLite，数据库和备份应限制为仅服务运维用户可读。
+Meta Instagram API 每次最多读取最近 125 条媒体中属于视频的帖子，可以采集触达人数。TikTok Display API 每次最多读取最近 100 条公开视频。指标按日保留快照，历史增量从第二个采集日开始显示。轮换令牌保存在服务器 SQLite，数据库和备份应限制为仅服务运维用户可读。
 
 ### Uptime and delivery alerts
 
diff --git a/deploy/ubuntu-setup.sh b/deploy/ubuntu-setup.sh
index 6b2f262..d0fe3ff 100755
--- a/deploy/ubuntu-setup.sh
+++ b/deploy/ubuntu-setup.sh
@@ -71,6 +71,9 @@ VISITOR_RETENTION_DAYS=${VISITOR_RETENTION_DAYS:-30}
 ANALYTICS_COUNTRY_HEADER=${ANALYTICS_COUNTRY_HEADER:-}
 ANALYTICS_COUNTRY_DB=${ANALYTICS_COUNTRY_DB:-}
 ANALYTICS_CLIENT_IP_HEADER=${ANALYTICS_CLIENT_IP_HEADER:-X-Visitor-IP}
+INSTAGRAM_PUBLIC_HANDLE=${INSTAGRAM_PUBLIC_HANDLE:-}
+HASDATA_API_KEY=${HASDATA_API_KEY:-}
+TIKTOK_PUBLIC_HANDLE=${TIKTOK_PUBLIC_HANDLE:-}
 INSTAGRAM_USER_ID=${INSTAGRAM_USER_ID:-}
 INSTAGRAM_ACCESS_TOKEN=${INSTAGRAM_ACCESS_TOKEN:-}
 INSTAGRAM_API_VERSION=${INSTAGRAM_API_VERSION:-v24.0}
diff --git a/lib/social-dashboard.ts b/lib/social-dashboard.ts
new file mode 100644
index 0000000..2088779
--- /dev/null
+++ b/lib/social-dashboard.ts
@@ -0,0 +1,104 @@
+import { analyticsDay, analyticsRangeStart } from "./analytics-day";
+import { SOCIAL_PLATFORMS, type SocialPlatform } from "./social";
+import { instagramPublicHandle, socialConfigured, tiktokPublicHandle } from "./social-sync";
+import {
+  promotionTraffic, socialPosts, socialSyncStates, SYNC_TIMEOUT_MS,
+  type PromotionTraffic, type SocialSyncState,
+} from "./store";
+
+function failureHint(code: string | null) {
+  switch (code) {
+    case "401":
+    case "403": return "请检查接口密钥、账号授权和访问权限。";
+    case "402": return "请检查接口账户余额。";
+    case "429": return "请求受限，请检查接口额度和调用频率。";
+    case "timeout": return "接口请求超时，请检查网络和平台状态。";
+    case "network": return "无法连接平台，请检查服务器网络。";
+    case "response": return "接口返回的数据格式异常。";
+    default: return code && /^\d{3}$/.test(code) ? `接口返回 HTTP ${code}，请检查平台服务。` : "请检查账号配置和采集服务日志。";
+  }
+}
+
+function scanStatus(configured: boolean, state: SocialSyncState | undefined, now: Date) {
+  if (!configured && state) return { label: "配置缺失", hint: "已有扫描记录，请检查当前接口配置。", warning: true };
+  if (!configured) return { label: "未配置", hint: "", warning: false };
+  if (state?.status === "running") {
+    const stalled = now.getTime() - Date.parse(state.started_at) >= SYNC_TIMEOUT_MS;
+    return stalled
+      ? { label: "扫描超时", hint: "已超过 30 分钟，请检查采集服务。", warning: true }
+      : { label: "正在扫描", hint: "", warning: false };
+  }
+  // Allow the 09:15 Beijing timer half an hour before flagging a missed run.
+  const dueToday = now.getTime() >= Date.parse(`${analyticsDay(now)}T09:45:00+08:00`);
+  const expectedDay = analyticsRangeStart(dueToday ? 1 : 2, now);
+  if (!state) return { label: "等待首次扫描", hint: "如已过采集时间，请检查定时任务。", warning: true };
+  if (state.status === "failed") return { label: "扫描失败", hint: failureHint(state.failure), warning: true };
+  if (analyticsDay(new Date(state.finished_at ?? state.started_at)) < expectedDay) {
+    return { label: "扫描逾期", hint: "未收到最近一次定时扫描的结果，请检查定时任务。", warning: true };
+  }
+  if (state.status === "partial") {
+    return { label: "数据不全", hint: `有 ${state.missing} 条记录缺少播放量或视频信息。`, warning: true };
+  }
+  if (!state.total) return { label: "未发现视频", hint: "请确认账号和视频的公开状态。", warning: true };
+  return { label: "扫描成功", hint: "", warning: false };
+}
+
+export function platformScans(now = new Date()) {
+  const states = socialSyncStates();
+  return SOCIAL_PLATFORMS.map(platform => {
+    const state = states.find(item => item.platform === platform);
+    const configured = socialConfigured(platform);
+    const handle = platform === "instagram" ? instagramPublicHandle() : tiktokPublicHandle();
+    return { platform, state, configured, handle, ...scanStatus(configured, state, now) };
+  });
+}
+
+const emptyTraffic: PromotionTraffic = { visits: 0, attempts: 0, results: 0, checkouts: 0 };
+
+function addTraffic(total: PromotionTraffic, row: PromotionTraffic) {
+  total.visits += row.visits;
+  total.attempts += row.attempts;
+  total.results += row.results;
+  total.checkouts += row.checkouts;
+}
+
+export function viewChange(latest?: number | null, previous?: number | null) {
+  return latest != null && previous != null ? latest - previous : null;
+}
+
+export function videoReport(from: string, to: string, platform?: SocialPlatform) {
+  const posts = socialPosts().filter(post => !platform || post.platform === platform);
+  const uses = new Map<string, number>();
+  for (const post of posts) {
+    const key = post.platform + "/" + post.campaign;
+    uses.set(key, (uses.get(key) ?? 0) + 1);
+  }
+
+  const totals = { ...emptyTraffic };
+  const channels = { video: { ...emptyTraffic }, profile: { ...emptyTraffic }, other: { ...emptyTraffic } };
+  const byCampaign = new Map<string, PromotionTraffic>();
+  for (const row of promotionTraffic(from, to)) {
+    if (platform && row.source !== platform) continue;
+    addTraffic(totals, row);
+    const key = row.source + "/" + row.campaign;
+    if (row.campaign === "profile") {
+      addTraffic(channels.profile, row);
+    } else if (row.campaign && uses.get(key) === 1) {
+      addTraffic(channels.video, row);
+      byCampaign.set(key, row);
+    } else {
+      addTraffic(channels.other, row);
+    }
+  }
+
+  const videos = posts.map(post => {
+    const key = post.platform + "/" + post.campaign;
+    // Legacy campaigns may be shared by multiple videos or reserved for the profile.
+    const shared = !post.campaign || post.campaign === "profile" || uses.get(key) !== 1;
+    const traffic = shared ? null : byCampaign.get(key) ?? emptyTraffic;
+    const [latest, previous] = post.snapshots;
+    const change = viewChange(latest?.views, previous?.views);
+    return { ...post, traffic, change };
+  });
+  return { videos, totals, channels };
+}
diff --git a/lib/social-sync.ts b/lib/social-sync.ts
index 7fa318e..3fcec57 100644
--- a/lib/social-sync.ts
+++ b/lib/social-sync.ts
@@ -6,16 +6,29 @@ function required(name: string) {
   return process.env[name]?.trim() ?? "";
 }
 
+export function instagramPublicHandle() {
+  return required("HASDATA_API_KEY") ? required("INSTAGRAM_PUBLIC_HANDLE").replace(/^@/, "") : "";
+}
+
+export function tiktokPublicHandle() {
+  return required("HASDATA_API_KEY") ? required("TIKTOK_PUBLIC_HANDLE").replace(/^@/, "") : "";
+}
+
 export function socialConfigured(platform: SocialPlatform) {
-  if (platform === "instagram") return Boolean(required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID"));
+  if (platform === "instagram") {
+    return Boolean(instagramPublicHandle() || (required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID")));
+  }
+  if (tiktokPublicHandle()) return true;
   return Boolean(
     required("TIKTOK_CLIENT_KEY") && required("TIKTOK_CLIENT_SECRET") && required("TIKTOK_REFRESH_TOKEN"),
   );
 }
 
-async function json(url: URL, options: RequestInit = {}) {
-  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(15_000), cache: "no-store" });
-  if (!response.ok) throw new Error("platform request failed");
+class PlatformError extends Error {}
+
+async function json(url: URL, options: RequestInit = {}, timeoutMs = 15_000) {
+  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
+  if (!response.ok) throw new PlatformError(String(response.status));
   return response.json();
 }
 
@@ -23,7 +36,8 @@ function count(value: unknown) {
   return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
 }
 
-function iso(value: string | number) {
+function iso(value: unknown) {
+  if (typeof value !== "string" && typeof value !== "number") return null;
   const date = new Date(typeof value === "number" ? value * 1000 : value);
   return Number.isFinite(date.getTime()) ? date.toISOString() : null;
 }
@@ -84,7 +98,41 @@ type InstagramMedia = {
   comments_count?: number;
 };
 
+async function syncPublicInstagram(handle: string) {
+  if (!/^[a-z0-9._]{1,30}$/i.test(handle)) throw new Error("invalid public Instagram handle");
+
+  const url = new URL("https://api.hasdata.com/scrape/instagram/reels");
+  url.search = new URLSearchParams({ handle, limit: "12" }).toString();
+  const result = await json(url, { headers: { "x-api-key": required("HASDATA_API_KEY") } }, 60_000);
+  if (!Array.isArray(result?.reels)) throw new PlatformError("response");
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
+    });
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
@@ -100,7 +148,7 @@ async function syncInstagram() {
   let missing = 0;
   for (let page = 0; page < MAX_PAGES; page++) {
     const data = await json(url, options);
-    if (!Array.isArray(data.data)) throw new Error("Instagram media unavailable");
+    if (!Array.isArray(data.data)) throw new PlatformError("response");
     const media = (data.data as InstagramMedia[]).filter((item) => item.media_type === "VIDEO");
     for (let index = 0; index < media.length; index += 4) {
       await Promise.all(media.slice(index, index + 4).map(async (item) => {
@@ -117,22 +165,23 @@ async function syncInstagram() {
         };
         const insightUrl = new URL(`${item.id}/insights`, base);
         insightUrl.searchParams.set("metric", "views,reach,shares");
-        let metrics: SocialCounts | null = null;
+        const metrics: SocialCounts = {
+          views: null, reach: null, shares: null, likes: count(item.like_count), comments: count(item.comments_count),
+        };
         try {
           const result = await json(insightUrl, options);
           if (!Array.isArray(result.data)) throw new Error("Instagram insights unavailable");
           const values = new Map<string, unknown>(result.data.map((metric: { name: string; values?: { value?: number }[]; total_value?: { value?: number } }) => [
             metric.name, metric.values?.[0]?.value ?? metric.total_value?.value,
           ]));
-          metrics = {
-            views: count(values.get("views")), reach: count(values.get("reach")),
-            likes: count(item.like_count), comments: count(item.comments_count), shares: count(values.get("shares")),
-          };
+          metrics.views = count(values.get("views"));
+          metrics.reach = count(values.get("reach"));
+          metrics.shares = count(values.get("shares"));
           if (metrics.views === null) missing++;
         } catch {
           missing++;
         }
-        saveSocialPost(post, metrics, "api");
+        saveSocialPost(post, metrics);
         total++;
       }));
     }
@@ -143,6 +192,9 @@ async function syncInstagram() {
 }
 
 async function syncTikTok() {
+  const publicHandle = tiktokPublicHandle();
+  if (publicHandle) return syncPublicTikTok(publicHandle);
+
   const token = await tiktokToken();
   const url = new URL("https://open.tiktokapis.com/v2/video/list/");
   url.searchParams.set("fields", "id,create_time,title,video_description,share_url,view_count,like_count,comment_count,share_count");
@@ -155,7 +207,7 @@ async function syncTikTok() {
       headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
       body: JSON.stringify({ max_count: 20, cursor }),
     });
-    if (result.error?.code !== "ok" || !Array.isArray(result.data?.videos)) throw new Error("TikTok videos unavailable");
+    if (result.error?.code !== "ok" || !Array.isArray(result.data?.videos)) throw new PlatformError("response");
     for (const video of result.data.videos) {
       const link = socialPostLink(video.share_url, "tiktok");
       const publishedAt = iso(video.create_time);
@@ -169,7 +221,7 @@ async function syncTikTok() {
         caption: video.video_description || video.title || "",
       }, {
         views, reach: null, likes: count(video.like_count), comments: count(video.comment_count), shares: count(video.share_count),
-      }, "api");
+      });
       if (views === null) missing++;
       total++;
     }
@@ -180,6 +232,36 @@ async function syncTikTok() {
   return { total, missing };
 }
 
+async function syncPublicTikTok(handle: string) {
+  if (!/^[a-z0-9._]{1,24}$/i.test(handle)) throw new PlatformError("configuration");
+  const url = new URL("https://api.hasdata.com/scrape/tiktok/posts");
+  url.search = new URLSearchParams({ handle }).toString();
+  const result = await json(url, { headers: { "x-api-key": required("HASDATA_API_KEY") } }, 60_000);
+  if (!Array.isArray(result?.posts)) throw new PlatformError("response");
+
+  let total = 0;
+  let missing = 0;
+  for (const video of result.posts.filter((post: { mediaType?: string }) => post.mediaType === "video")) {
+    const link = socialPostLink(video?.url, "tiktok");
+    const publishedAt = iso(video?.createTime);
+    if (!link || !publishedAt || (video.author?.username && video.author.username.toLowerCase() !== handle.toLowerCase())) {
+      missing++;
+      continue;
+    }
+    const views = count(video.plays);
+    saveSocialPost({
+      ...link, platform: "tiktok", publishedAt,
+      caption: typeof video.description === "string" ? video.description : "",
+      campaign: videoCampaign("tiktok", link.id),
+    }, {
+      views, reach: null, likes: count(video.likes), comments: count(video.comments), shares: count(video.shares),
+    });
+    if (views === null) missing++;
+    total++;
+  }
+  return { total, missing };
+}
+
 export async function syncSocial() {
   return Promise.all(SOCIAL_PLATFORMS.map(async (platform) => {
     if (!socialConfigured(platform)) return { platform, status: "unconfigured" };
@@ -190,9 +272,15 @@ export async function syncSocial() {
       const status = missing ? "partial" : "ok";
       finishSocialSync(platform, attempt, status, total, missing);
       return { platform, status, total, missing };
-    } catch {
-      finishSocialSync(platform, attempt, "failed", 0, 0);
-      return { platform, status: "failed" };
+    } catch (error) {
+      // Only store a category or HTTP status. API exceptions can contain private request parameters.
+      let failure = "unknown";
+      if (error instanceof PlatformError) failure = error.message;
+      else if (error instanceof Error && error.name === "TimeoutError") failure = "timeout";
+      else if (error instanceof TypeError && error.message === "fetch failed") failure = "network";
+      else if (error instanceof SyntaxError) failure = "response";
+      finishSocialSync(platform, attempt, "failed", 0, 0, failure);
+      return { platform, status: "failed", failure };
     }
   }));
 }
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
