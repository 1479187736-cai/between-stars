export const SOCIAL_PLATFORMS = ["instagram", "tiktok"] as const;
export type SocialPlatform = typeof SOCIAL_PLATFORMS[number];

export const SOCIAL_NAMES: Record<SocialPlatform, string> = { instagram: "Instagram", tiktok: "TikTok" };

export type SocialPost = {
  platform: SocialPlatform;
  id: string;
  url: string;
  caption: string;
  publishedAt: string;
  campaign: string;
};

export type SocialCounts = {
  views: number | null;
  reach: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
};

export function socialPostLink(value: unknown, platform: SocialPlatform) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (platform === "instagram" && ["instagram.com", "www.instagram.com"].includes(url.hostname)) {
      const match = url.pathname.match(/^\/(reel|reels|p|tv)\/([a-zA-Z0-9_-]{1,50})\/?$/);
      if (match) {
        const type = match[1] === "reels" ? "reel" : match[1];
        return { id: match[2], url: `https://www.instagram.com/${type}/${match[2]}/` };
      }
    }
    if (platform === "tiktok" && ["tiktok.com", "www.tiktok.com", "m.tiktok.com"].includes(url.hostname)) {
      const match = url.pathname.match(/^\/@([a-zA-Z0-9_.-]{1,50})\/video\/(\d{1,30})\/?$/);
      if (match) return { id: match[2], url: `https://www.tiktok.com/@${match[1]}/video/${match[2]}` };
    }
  } catch {
    return null;
  }
  return null;
}

export function videoCampaign(platform: SocialPlatform, id: string) {
  return `${platform === "instagram" ? "ig" : "tk"}-${id.toLowerCase()}`;
}

export function promotionLink(site: string, platform: SocialPlatform, campaign: string, landing: "/" | "/create" | "/sample" = "/") {
  const url = new URL(landing, site);
  url.search = new URLSearchParams({ utm_source: platform, utm_medium: "organic_social", utm_campaign: campaign }).toString();
  return url.toString();
}
