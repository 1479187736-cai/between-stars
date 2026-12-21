import { createHash } from "node:crypto";
import { SOCIAL_PLATFORMS, socialPostLink, videoCampaign, type SocialCounts, type SocialPlatform } from "./social";
import { claimSocialSync, finishSocialSync, getSocialCredential, saveSocialCredential, saveSocialPost } from "./store";

function required(name: string) {
  return process.env[name]?.trim() ?? "";
}

export function socialConfigured(platform: SocialPlatform) {
  if (platform === "instagram") return Boolean(required("INSTAGRAM_ACCESS_TOKEN") && required("INSTAGRAM_USER_ID"));
  return Boolean(
    required("TIKTOK_CLIENT_KEY") && required("TIKTOK_CLIENT_SECRET") && required("TIKTOK_REFRESH_TOKEN"),
  );
}

async function json(url: URL, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(15_000), cache: "no-store" });
  if (!response.ok) throw new Error("platform request failed");
  return response.json();
}

function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function iso(value: string | number) {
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

async function syncInstagram() {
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
    if (!Array.isArray(data.data)) throw new Error("Instagram media unavailable");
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
        let metrics: SocialCounts | null = null;
        try {
          const result = await json(insightUrl, options);
          if (!Array.isArray(result.data)) throw new Error("Instagram insights unavailable");
          const values = new Map<string, unknown>(result.data.map((metric: { name: string; values?: { value?: number }[]; total_value?: { value?: number } }) => [
            metric.name, metric.values?.[0]?.value ?? metric.total_value?.value,
          ]));
          metrics = {
            views: count(values.get("views")), reach: count(values.get("reach")),
            likes: count(item.like_count), comments: count(item.comments_count), shares: count(values.get("shares")),
          };
          if (metrics.views === null) missing++;
        } catch {
          missing++;
        }
        saveSocialPost(post, metrics, "api");
        total++;
      }));
    }
    if (!data.paging?.next || typeof data.paging?.cursors?.after !== "string") break;
    url.searchParams.set("after", data.paging.cursors.after);
  }
  return { total, missing };
}

async function syncTikTok() {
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
    if (result.error?.code !== "ok" || !Array.isArray(result.data?.videos)) throw new Error("TikTok videos unavailable");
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
      }, "api");
      if (views === null) missing++;
      total++;
    }
    const next = result.data.cursor;
    if (!result.data.has_more || typeof next !== "number" || next === cursor) break;
    cursor = next;
  }
  return { total, missing };
}

export async function syncSocial() {
  return Promise.all(SOCIAL_PLATFORMS.map(async (platform) => {
    if (!socialConfigured(platform)) return { platform, status: "unconfigured" };
    const attempt = claimSocialSync(platform);
    if (!attempt) return { platform, status: "running" };
    try {
      const { total, missing } = await (platform === "instagram" ? syncInstagram() : syncTikTok());
      const status = missing ? "partial" : "ok";
      finishSocialSync(platform, attempt, status, total, missing);
      return { platform, status, total, missing };
    } catch {
      finishSocialSync(platform, attempt, "failed", 0, 0);
      return { platform, status: "failed" };
    }
  }));
}
