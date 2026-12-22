import { analyticsDay, analyticsRangeStart } from "./analytics-day";
import { SOCIAL_PLATFORMS, type SocialPlatform } from "./social";
import { instagramPublicHandle, socialConfigured, tiktokPublicHandle } from "./social-sync";
import {
  promotionTraffic, socialPosts, socialSyncStates, SYNC_TIMEOUT_MS,
  type PromotionTraffic, type SocialSyncState,
} from "./store";

export const SOCIAL_SYNC_TIME = "10:00";

function failureHint(code: string | null) {
  switch (code) {
    case "401":
    case "403": return "请检查接口密钥、账号授权和访问权限。";
    case "402": return "请检查接口账户余额。";
    case "429": return "请求受限，请检查接口额度和调用频率。";
    case "timeout": return "接口请求超时，请检查网络和平台状态。";
    case "network": return "无法连接平台，请检查服务器网络。";
    case "response": return "接口返回的数据格式异常。";
    default: return code && /^\d{3}$/.test(code) ? `接口返回 HTTP ${code}，请检查平台服务。` : "请检查账号配置和采集服务日志。";
  }
}

function scanStatus(configured: boolean, state: SocialSyncState | undefined, now: Date) {
  if (!configured && state) return { label: "配置缺失", hint: "已有扫描记录，请检查当前接口配置。", warning: true };
  if (!configured) return { label: "未配置", hint: "", warning: false };
  if (state?.status === "running") {
    const stalled = now.getTime() - Date.parse(state.started_at) >= SYNC_TIMEOUT_MS;
    return stalled
      ? { label: "扫描超时", hint: "已超过 30 分钟，请检查采集服务。", warning: true }
      : { label: "正在扫描", hint: "", warning: false };
  }
  // Allow half an hour after the scheduled run before flagging a missed scan.
  const dueToday = now.getTime() >= Date.parse(`${analyticsDay(now)}T${SOCIAL_SYNC_TIME}:00+08:00`) + 30 * 60_000;
  const expectedDay = analyticsRangeStart(dueToday ? 1 : 2, now);
  if (!state) return { label: "等待首次扫描", hint: "如已过采集时间，请检查定时任务。", warning: true };
  if (state.status === "failed") return { label: "扫描失败", hint: failureHint(state.failure), warning: true };
  if (analyticsDay(new Date(state.finished_at ?? state.started_at)) < expectedDay) {
    return { label: "扫描逾期", hint: "未收到最近一次定时扫描的结果，请检查定时任务。", warning: true };
  }
  if (state.status === "partial") {
    return { label: "数据不全", hint: `有 ${state.missing} 条记录缺少播放量或视频信息。`, warning: true };
  }
  if (!state.total) return { label: "未发现视频", hint: "请确认账号和视频的公开状态。", warning: true };
  return { label: "扫描成功", hint: "", warning: false };
}

export function platformScans(now = new Date()) {
  const states = socialSyncStates();
  return SOCIAL_PLATFORMS.map(platform => {
    const state = states.find(item => item.platform === platform);
    const configured = socialConfigured(platform);
    const handle = platform === "instagram" ? instagramPublicHandle() : tiktokPublicHandle();
    return { platform, state, configured, handle, ...scanStatus(configured, state, now) };
  });
}

const emptyTraffic: PromotionTraffic = { visits: 0, attempts: 0, results: 0, checkouts: 0 };

function addTraffic(total: PromotionTraffic, row: PromotionTraffic) {
  total.visits += row.visits;
  total.attempts += row.attempts;
  total.results += row.results;
  total.checkouts += row.checkouts;
}

export function viewChange(latest?: number | null, previous?: number | null) {
  return latest != null && previous != null ? latest - previous : null;
}

export function videoReport(from: string, to: string, platform?: SocialPlatform) {
  const posts = socialPosts().filter(post => !platform || post.platform === platform);
  const uses = new Map<string, number>();
  for (const post of posts) {
    const key = post.platform + "/" + post.campaign;
    uses.set(key, (uses.get(key) ?? 0) + 1);
  }

  const totals = { ...emptyTraffic };
  const channels = { video: { ...emptyTraffic }, profile: { ...emptyTraffic }, other: { ...emptyTraffic } };
  const byCampaign = new Map<string, PromotionTraffic>();
  for (const row of promotionTraffic(from, to)) {
    if (platform && row.source !== platform) continue;
    addTraffic(totals, row);
    const key = row.source + "/" + row.campaign;
    if (row.campaign === "profile") {
      addTraffic(channels.profile, row);
    } else if (row.campaign && uses.get(key) === 1) {
      addTraffic(channels.video, row);
      byCampaign.set(key, row);
    } else {
      addTraffic(channels.other, row);
    }
  }

  const videos = posts.map(post => {
    const key = post.platform + "/" + post.campaign;
    // Legacy campaigns may be shared by multiple videos or reserved for the profile.
    const shared = !post.campaign || post.campaign === "profile" || uses.get(key) !== 1;
    const traffic = shared ? null : byCampaign.get(key) ?? emptyTraffic;
    const [latest, previous] = post.snapshots;
    const change = viewChange(latest?.views, previous?.views);
    return { ...post, traffic, change };
  });
  return { videos, totals, channels };
}
