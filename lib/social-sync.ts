import { createHash } from "node:crypto";
import { SOCIAL_PLATFORMS, socialPostLink, videoCampaign, type SocialCounts, type SocialPlatform } from "./social";
import { claimSocialSync, finishSocialSync, getSocialCredential, saveSocialCredential, saveSocialPost } from "./store";

function required(name: string) {
  return process.env[name]?.trim() ?? "";
}

export function instagramPublicHandle() {
  return required("HASDATA_API_KEY") ? required("INSTAGRAM_PUBLIC_HANDLE").replace(/^@/, "") : "";
}

export function tiktokPublicHandle() {
  return required("HASDATA_API_KEY") ? required("TIKTOK_PUBLIC_HANDLE").replace(/^@/, "") : "";
}

export function socialConfigured(platform: SocialPlatform) {
  if (platform === "instagram") {
    return Boolean(instagramPublicHandle() || (required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID")));
  }
  if (tiktokPublicHandle()) return true;
  return Boolean(
    required("TIKTOK_CLIENT_KEY") && required("TIKTOK_CLIENT_SECRET") && required("TIKTOK_REFRESH_TOKEN"),
  );
}

class PlatformError extends Error {}

async function json(url: URL, options: RequestInit = {}, timeoutMs = 15_000) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
  if (!response.ok) throw new PlatformError(String(response.status));
  return response.json();
}

function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function iso(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const date = new Date(typeof value === "number" ? value * 1000 : value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

function seedKey(seed: string) {
  return createHash("sha256").update(seed).digest("hex");
}

async function instagramToken() {
  const seed = required("INSTAGRAM_ACCESS_TOKEN");
  const key = seedKey(seed);
  const stored = getSocialCredential("instagram", key);
  const token = stored?.value ?? seed;
  if (!stored) {
    // The configured seed must be a freshly issued long-lived token.
    saveSocialCredential("instagram", key, seed);
    return seed;
  }
  if (Date.now() - Date.parse(stored.updated_at) < 30 * 86_400_000) return token;
  const url = new URL("https://graph.instagram.com/refresh_access_token");
  url.search = new URLSearchParams({ grant_type: "ig_refresh_token", access_token: token }).toString();
  const data = await json(url);
  if (typeof data.access_token !== "string") throw new Error("instagram refresh failed");
  saveSocialCredential("instagram", key, data.access_token);
  return data.access_token;
}

async function tiktokToken() {
  const seed = required("TIKTOK_REFRESH_TOKEN");
  const key = seedKey(seed);
  const stored = getSocialCredential("tiktok", key);
  const data = await json(new URL("https://open.tiktokapis.com/v2/oauth/token/"), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: required("TIKTOK_CLIENT_KEY"),
      client_secret: required("TIKTOK_CLIENT_SECRET"),
      grant_type: "refresh_token",
      refresh_token: stored?.value ?? seed,
    }),
  });
  if (typeof data.access_token !== "string" || typeof data.refresh_token !== "string") {
    throw new Error("tiktok refresh failed");
  }
  saveSocialCredential("tiktok", key, data.refresh_token);
  return data.access_token;
}

const MAX_PAGES = 5;

type InstagramMedia = {
  id: string;
  media_type: string;
  permalink: string;
  timestamp: string;
  caption?: string;
  like_count?: number;
  comments_count?: number;
};

async function syncPublicInstagram(handle: string) {
  if (!/^[a-z0-9._]{1,30}$/i.test(handle)) throw new Error("invalid public Instagram handle");

  const url = new URL("https://api.hasdata.com/scrape/instagram/reels");
  url.search = new URLSearchParams({ handle, limit: "12" }).toString();
  const result = await json(url, { headers: { "x-api-key": required("HASDATA_API_KEY") } }, 60_000);
  if (!Array.isArray(result?.reels)) throw new PlatformError("response");

  let total = 0;
  let missing = 0;
  for (const reel of result.reels) {
    const link = socialPostLink(reel?.url, "instagram");
    const publishedAt = iso(reel?.timestamp);
    if (!link || !publishedAt) {
      missing++;
      continue;
    }
    const views = count(reel.playsCount);
    saveSocialPost({
      ...link, platform: "instagram", publishedAt,
      caption: typeof reel.caption === "string" ? reel.caption : "",
      campaign: videoCampaign("instagram", link.id),
    }, {
      views, reach: null, likes: count(reel.likesCount), comments: count(reel.commentsCount), shares: null,
    });
    if (views === null) missing++;
    total++;
  }
  return { total, missing };
}

async function syncInstagram() {
  const publicHandle = instagramPublicHandle();
  if (publicHandle) return syncPublicInstagram(publicHandle);

  const token = await instagramToken();
  const version = required("INSTAGRAM_API_VERSION") || "v24.0";
  const user = required("INSTAGRAM_USER_ID");
  if (!/^v\d+\.0$/.test(version) || !/^\d+$/.test(user)) throw new Error("invalid Instagram configuration");
  const base = `https://graph.instagram.com/${version}/`;
  const url = new URL(`${user}/media`, base);
  url.search = new URLSearchParams({
    fields: "id,caption,media_type,permalink,timestamp,like_count,comments_count",
    limit: "25",
  }).toString();
  const options = { headers: { Authorization: `Bearer ${token}` } };
  let total = 0;
  let missing = 0;
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await json(url, options);
    if (!Array.isArray(data.data)) throw new PlatformError("response");
    const media = (data.data as InstagramMedia[]).filter((item) => item.media_type === "VIDEO");
    for (let index = 0; index < media.length; index += 4) {
      await Promise.all(media.slice(index, index + 4).map(async (item) => {
        const link = socialPostLink(item.permalink, "instagram");
        const publishedAt = iso(item.timestamp);
        if (!link || !publishedAt || typeof item.id !== "string" || !/^\d+$/.test(item.id)) {
          missing++;
          return;
        }
        const post = {
          ...link, platform: "instagram" as const, publishedAt,
          caption: typeof item.caption === "string" ? item.caption : "",
          campaign: videoCampaign("instagram", link.id),
        };
        const insightUrl = new URL(`${item.id}/insights`, base);
        insightUrl.searchParams.set("metric", "views,reach,shares");
        const metrics: SocialCounts = {
          views: null, reach: null, shares: null, likes: count(item.like_count), comments: count(item.comments_count),
        };
        try {
          const result = await json(insightUrl, options);
          if (!Array.isArray(result.data)) throw new Error("Instagram insights unavailable");
          const values = new Map<string, unknown>(result.data.map((metric: { name: string; values?: { value?: number }[]; total_value?: { value?: number } }) => [
            metric.name, metric.values?.[0]?.value ?? metric.total_value?.value,
          ]));
          metrics.views = count(values.get("views"));
          metrics.reach = count(values.get("reach"));
          metrics.shares = count(values.get("shares"));
          if (metrics.views === null) missing++;
        } catch {
          missing++;
        }
        saveSocialPost(post, metrics);
        total++;
      }));
    }
    if (!data.paging?.next || typeof data.paging?.cursors?.after !== "string") break;
    url.searchParams.set("after", data.paging.cursors.after);
  }
  return { total, missing };
}

async function syncTikTok() {
  const publicHandle = tiktokPublicHandle();
  if (publicHandle) return syncPublicTikTok(publicHandle);

  const token = await tiktokToken();
  const url = new URL("https://open.tiktokapis.com/v2/video/list/");
  url.searchParams.set("fields", "id,create_time,title,video_description,share_url,view_count,like_count,comment_count,share_count");
  let cursor: number | undefined;
  let total = 0;
  let missing = 0;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await json(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ max_count: 20, cursor }),
    });
    if (result.error?.code !== "ok" || !Array.isArray(result.data?.videos)) throw new PlatformError("response");
    for (const video of result.data.videos) {
      const link = socialPostLink(video.share_url, "tiktok");
      const publishedAt = iso(video.create_time);
      if (!link || !publishedAt) {
        missing++;
        continue;
      }
      const views = count(video.view_count);
      saveSocialPost({
        ...link, platform: "tiktok", publishedAt, campaign: videoCampaign("tiktok", link.id),
        caption: video.video_description || video.title || "",
      }, {
        views, reach: null, likes: count(video.like_count), comments: count(video.comment_count), shares: count(video.share_count),
      });
      if (views === null) missing++;
      total++;
    }
    const next = result.data.cursor;
    if (!result.data.has_more || typeof next !== "number" || next === cursor) break;
    cursor = next;
  }
  return { total, missing };
}

async function syncPublicTikTok(handle: string) {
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

export async function syncSocialPlatform(platform: SocialPlatform) {
  if (!socialConfigured(platform)) return { platform, status: "unconfigured" };
  const attempt = claimSocialSync(platform);
  if (!attempt) return { platform, status: "running" };
  try {
    const { total, missing } = await (platform === "instagram" ? syncInstagram() : syncTikTok());
    const status = missing ? "partial" : "ok";
    finishSocialSync(platform, attempt, status, total, missing);
    return { platform, status, total, missing };
  } catch (error) {
    // Only store a category or HTTP status. API exceptions can contain private request parameters.
    let failure = "unknown";
    if (error instanceof PlatformError) failure = error.message;
    else if (error instanceof Error && error.name === "TimeoutError") failure = "timeout";
    else if (error instanceof TypeError && error.message === "fetch failed") failure = "network";
    else if (error instanceof SyntaxError) failure = "response";
    finishSocialSync(platform, attempt, "failed", 0, 0, failure);
    return { platform, status: "failed", failure };
  }
}

export async function syncSocial() {
  return Promise.all(SOCIAL_PLATFORMS.map(syncSocialPlatform));
}
