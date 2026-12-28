export const TRAFFIC_STEPS = {
  sample_view: 1,
  create_view: 2,
  form_start: 4,
  form_submit: 8,
  form_invalid: 16,
  form_error: 32,
  preview_view: 64,
  checkout_click: 128,
  create_click: 256,
  quick_start: 512,
  quick_invalid: 1024,
  quick_result: 2048,
  quick_share: 4096,
  topic_attraction: 8192,
  topic_memories: 16384,
  topic_conflict: 32768,
  topic_connection: 65536,
  topic_future: 131072,
  report_view: 262144,
  moon_view: 524288,
  moon_start: 1048576,
  moon_result: 2097152,
  moon_share: 4194304,
  quiz_view: 8388608,
  quiz_start: 16777216,
  quiz_result: 33554432,
  quiz_share: 67108864,
  zodiac_view: 134217728,
  zodiac_start: 268435456,
  zodiac_result: 536870912,
  zodiac_share: 1073741824,
  // SQL masks support 64 bits. Keep browser-side checks above bit 30 out of JS bitwise operators.
  portrait_view: 2 ** 31,
  portrait_start: 2 ** 32,
  portrait_result: 2 ** 33,
  portrait_explore: 2 ** 34,
  portrait_share: 2 ** 35,
  portrait_example: 2 ** 36,
  oracle_draw: 2 ** 37,
  oracle_share: 2 ** 38,
  home_sample_open: 2 ** 39,
  offer_sample_open: 2 ** 40,
  weekly_answer: 2 ** 41,
} as const;

export const TRAFFIC_SOURCES: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  search: "搜索引擎",
  referral: "其他网站",
  campaign: "其他推广",
  direct: "直接访问或来源未传递",
};

export type EntryMetadata = {
  source: string;
  campaign: string | null;
  device: string;
  landing: string;
  referrer: string | null;
};

export function campaignSlug(value: unknown) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,59}$/i.test(value)
    ? value.toLowerCase()
    : null;
}

function platform(host: string) {
  const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (matches("instagram.com") || matches("instagr.am")) return "instagram";
  if (matches("tiktok.com")) return "tiktok";
  if (matches("facebook.com") || matches("fb.com")) return "facebook";
  if (
    /(^|\.)google\.(?:com|[a-z]{2}|co\.[a-z]{2})$/.test(host) ||
    ["bing.com", "duckduckgo.com", "baidu.com", "search.yahoo.com", "yandex.com"].some(matches)
  ) return "search";
  return null;
}

export function publicLanding(path: unknown) {
  if (path === "/" || path === "/create" || path === "/sample" || path === "/privacy" || path === "/terms") {
    return path;
  }
  if (typeof path !== "string") return "其他页面";
  if (["/myself", "/relationships", "/this-week", "/moon-match", "/love-quiz", "/compatibility", "/compatibility/*"].includes(path)) return path;
  if (path.startsWith("/journal/")) return "/journal/*";
  if (path === "/types" || path.startsWith("/types/")) return path === "/types" ? path : "/types/*";
  if (/^\/questions\/(crush|ex|together|again|complicated|curious|contrast)$/.test(path)) return path;
  if (path.startsWith("/compatibility/")) return "/compatibility/*";
  // Never send or persist a private order ID, report token or query string.
  const base = path.split("/")[1];
  return ["preview", "success", "report", "checkout"].includes(base) ? `/${base}/*` : "其他页面";
}

export function referrerHost(referrer: string, ownHost: string) {
  try {
    const url = new URL(referrer);
    return ["http:", "https:"].includes(url.protocol) && url.hostname !== ownHost ? url.hostname : "";
  } catch {
    return "";
  }
}

export function entryMetadata(value: unknown, agent: string): EntryMetadata {
  const entry = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const rawHost = typeof entry.referrer === "string" ? entry.referrer.toLowerCase() : "";
  const referrer = /^(?=.{1,150}$)(?:[a-z0-9-]+\.)+[a-z0-9-]+$/.test(rawHost) ? rawHost : null;
  const tagged = campaignSlug(entry.source);
  const campaign = campaignSlug(entry.campaign);
  const inApp = /Instagram/i.test(agent) ? "instagram"
    : /TikTok|BytedanceWebview|musical_ly|\btrill\//i.test(agent) ? "tiktok"
    : /FBAN|FBAV/i.test(agent) ? "facebook" : null;
  const taggedPlatform = tagged === "ig" ? "instagram" : tagged === "tt" ? "tiktok" : tagged;
  const recognizedTag = taggedPlatform === "instagram" || taggedPlatform === "tiktok" || taggedPlatform === "facebook";
  const source = recognizedTag ? taggedPlatform : (tagged || campaign) ? "campaign"
    : (referrer ? platform(referrer) : null) ?? inApp ?? (referrer ? "referral" : "direct");
  const device = inApp ? `${inApp}-app` : /iPad|Tablet|Android(?!.*Mobile)/i.test(agent) ? "tablet"
    : /Mobile|iPhone|Android/i.test(agent) ? "mobile" : agent ? "desktop" : "unknown";
  return { source, campaign, device, landing: publicLanding(entry.landing), referrer };
}
