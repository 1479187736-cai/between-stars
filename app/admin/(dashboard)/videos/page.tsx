import { PromotionLink } from "@/components/admin/PromotionLink";
import { adminTime } from "@/lib/admin-display";
import { appUrl } from "@/lib/config";
import { promotionLink, SOCIAL_NAMES, SOCIAL_PLATFORMS } from "@/lib/social";
import { socialConfigured } from "@/lib/social-sync";
import { socialPosts, socialSyncStates } from "@/lib/store";
import { saveVideoAction } from "../../actions";

const numbers = new Intl.NumberFormat("zh-CN");
const inputClass = "mt-1 w-full min-w-0 border border-ink/20 bg-cream px-3 py-2 text-base focus:border-wine focus:outline-none";
const SYNC_STATUS: Record<string, string> = {
  ok: "同步成功",
  partial: "部分视频缺少数据",
  running: "同步中",
  failed: "同步失败，请检查账号授权或接口配置",
};

function metric(value: number | null | undefined) {
  return value == null ? "—" : numbers.format(value);
}

function difference(current: number | null | undefined, previous: number | null | undefined) {
  if (current == null || previous == null) return "—";
  const change = current - previous;
  return `${change > 0 ? "+" : ""}${numbers.format(change)}`;
}

export default async function AdminVideosPage({ searchParams }: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error, saved } = await searchParams;
  const posts = socialPosts();
  const states = socialSyncStates();
  const site = appUrl();

  return (
    <div>
      <div className="border-b border-ink/15 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">视频推广</h1>
        <p className="mt-2 text-sm leading-6 text-muted">查看发布时间、播放表现和推广链接。所有时间均为北京时间。</p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {SOCIAL_PLATFORMS.map((platform) => {
          const state = states.find((entry) => entry.platform === platform);
          const connected = socialConfigured(platform);
          return (
            <section key={platform} className="min-w-0 border border-ink/10 bg-paper p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{SOCIAL_NAMES[platform]}</h2>
                <span className="border border-ink/15 px-2 py-1 text-xs text-muted">{connected ? "已配置授权" : "待配置授权"}</span>
              </div>
              <p className="mt-3 text-sm text-muted">
                {!connected ? "可先手动登记视频和数据。"
                  : !state ? "等待第一次数据同步。"
                  : `${SYNC_STATUS[state.status]} · ${adminTime(state.finished_at ?? state.started_at)}`}
              </p>
              {connected && state?.status === "partial" ? <p className="mt-1 text-xs text-muted">已保存 {state.total} 条视频。缺少播放量或视频明细的记录有 {state.missing} 条。</p> : null}
              <div className="mt-4">
                <PromotionLink url={promotionLink(site, platform, "profile")} label="复制主页推广链接" />
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-5 border border-ink/10 bg-paper">
        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-lg font-semibold">已登记的视频 <span className="ml-1 text-sm font-normal text-muted">{posts.length}</span></h2>
          <p className="mt-2 text-xs leading-5 text-muted">播放量是平台累计值。增量和上一次快照比较。Instagram 触达人数按平台口径显示。</p>
        </div>
        {posts.length ? (
          <ul className="divide-y divide-ink/10 border-t border-ink/10">
            {posts.map((post) => {
              const [latest, previous] = post.snapshots;
              return (
                <li key={`${post.platform}/${post.id}`} className="px-4 py-5 sm:px-5">
                  <div className="grid gap-4 lg:grid-cols-[minmax(14rem,1.1fr)_minmax(22rem,1fr)_auto] lg:items-start">
                    <div className="min-w-0">
                      <p className="text-xs text-muted">{SOCIAL_NAMES[post.platform]} · {adminTime(post.publishedAt)}</p>
                      <a href={post.url} target="_blank" rel="noreferrer" className="mt-2 line-clamp-2 block break-words font-medium text-wine underline-offset-4 hover:underline">
                        {post.caption || "查看平台原视频"} ↗
                      </a>
                      <p className="mt-1 break-all font-mono text-xs text-muted">{post.campaign}</p>
                    </div>
                    <dl className="grid grid-cols-3 gap-3 text-xs text-muted">
                      <div><dt>累计播放</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-ink">{metric(latest?.views)}</dd></div>
                      <div><dt>播放增量</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-ink">{difference(latest?.views, previous?.views)}</dd></div>
                      {post.platform === "instagram" ? <div><dt>触达人数</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-ink">{metric(latest?.reach)}</dd></div> : null}
                    </dl>
                    <PromotionLink url={promotionLink(site, post.platform, post.campaign)} label="复制视频推广链接" />
                  </div>
                  {latest ? (
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer text-wine">按日快照 · 最近更新 {adminTime(latest.captured_at)}</summary>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[31rem] text-left text-xs">
                          <thead className="bg-cream text-muted">
                            <tr>{["日期", "播放", "触达", "点赞", "评论", "分享", "数据来源"].map((label) => (
                              <th key={label} scope="col" className="px-2 py-2 font-medium">{label}</th>
                            ))}</tr>
                          </thead>
                          <tbody className="divide-y divide-ink/10">
                            {post.snapshots.map((sample) => (
                              <tr key={sample.day} className="tabular-nums">
                                <td className="px-2 py-2">{sample.day}</td>
                                {[sample.views, sample.reach, sample.likes, sample.comments, sample.shares].map((value, index) =>
                                  <td key={index} className="px-2 py-2">{metric(value)}</td>
                                )}
                                <td className="px-2 py-2">{sample.origin === "manual" ? "手动录入" : "平台接口"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : <p className="px-4 pb-5 text-sm text-muted sm:px-5">视频同步后会显示在这里。也可以先登记已经发布的视频。</p>}
      </section>

      <section className="mt-5 border border-ink/10 bg-paper p-4 sm:p-5">
        <h2 className="text-lg font-semibold">登记视频或补录数据</h2>
        <p className="mt-1 text-xs leading-5 text-muted">同一条视频使用相同原链接。填写播放或触达会更新当天的快照。</p>
        {saved === "1" ? <p role="status" className="mt-3 text-sm text-green-800">已保存。</p> : null}
        {error ? <p role="alert" className="mt-3 text-sm text-wine">保存失败。请检查平台原链接、发布时间、推广标记和累计数据。</p> : null}
        <form action={saveVideoAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="min-w-0 text-sm">平台
            <select name="platform" className={inputClass}>
              {SOCIAL_PLATFORMS.map((platform) => <option key={platform} value={platform}>{SOCIAL_NAMES[platform]}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-sm">发布时间
            <input name="published" type="datetime-local" required className={inputClass} />
          </label>
          <label className="min-w-0 text-sm sm:col-span-2">视频原链接
            <input name="url" type="url" required maxLength={500} className={inputClass} />
          </label>
          <label className="min-w-0 text-sm sm:col-span-2">标题或发布文案（选填）
            <textarea name="caption" rows={2} maxLength={2500} className={inputClass} />
          </label>
          <label className="min-w-0 text-sm">累计播放（选填）
            <input name="views" type="number" min={0} step={1} className={inputClass} />
          </label>
          <label className="min-w-0 text-sm">Instagram 累计触达（选填）
            <input name="reach" type="number" min={0} step={1} className={inputClass} />
          </label>
          <label className="min-w-0 text-sm">推广标记（选填）
            <input name="campaign" type="text" maxLength={60} pattern="[a-zA-Z0-9]([a-zA-Z0-9_]|-)*" className={inputClass} />
            <span className="mt-1 block text-xs text-muted">可用英文字母、数字、下划线和连字符。</span>
          </label>
          <div className="self-end">
            <button type="submit" className="rounded-full bg-wine px-6 py-2.5 text-sm text-white hover:bg-ink">保存视频</button>
          </div>
        </form>
      </section>
    </div>
  );
}
