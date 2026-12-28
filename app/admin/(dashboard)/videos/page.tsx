import Link from "next/link";
import { PeriodNav } from "@/components/admin/PeriodNav";
import { PromotionLink } from "@/components/admin/PromotionLink";
import { SyncSocialButton } from "@/components/admin/SyncSocialButton";
import { adminTime, startRate } from "@/lib/admin-display";
import { analyticsDay, analyticsRangeStart } from "@/lib/analytics-day";
import { appUrl } from "@/lib/config";
import { promotionLink, SOCIAL_NAMES, SOCIAL_PLATFORMS } from "@/lib/social";
import { platformScans, SOCIAL_SYNC_TIME, videoReport, viewChange } from "@/lib/social-dashboard";
import type { SocialSnapshot } from "@/lib/store";

const numbers = new Intl.NumberFormat("zh-CN");
const pageSize = 10;
const sortOptions = { recent: "最新发布", views: "累计播放", visits: "到站访问" } as const;

function metric(value: number | null | undefined) {
  return value == null ? "—" : numbers.format(value);
}

function signed(value: number | null) {
  return value != null && value > 0 ? "+" + metric(value) : metric(value);
}

function History({ snapshots, caption }: { snapshots: SocialSnapshot[]; caption: string }) {
  const max = Math.max(1, ...snapshots.map(item => item.views ?? 0));
  return (
    <details className="mt-3 text-xs">
      <summary className="w-fit cursor-pointer py-1 font-medium text-wine hover:underline">发布文案与采集记录（{snapshots.length}）</summary>
      {caption && <p className="mt-2 max-w-3xl whitespace-pre-wrap break-words leading-6 text-muted">{caption}</p>}
      {snapshots.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="block w-full text-right tabular-nums md:table md:min-w-[46rem]">
            <thead className="hidden bg-cream text-muted md:table-header-group"><tr>
              {["采集时间", "累计播放", "播放增量", "触达", "点赞", "评论", "分享", "来源"].map(label => (
                <th key={label} scope="col" className="px-3 py-2 font-medium first:text-left">{label}</th>
              ))}
            </tr></thead>
            <tbody className="block divide-y divide-ink/10 md:table-row-group">
              {snapshots.map((sample, index) => (
                <tr key={sample.day} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 md:table-row">
                  <td className="mr-auto whitespace-nowrap text-left text-muted md:px-3 md:py-2">{adminTime(sample.captured_at).slice(0, 16)}</td>
                  <td className="order-1 w-full font-medium md:w-1/4 md:px-3 md:py-2">
                    <div className="flex items-center justify-end gap-3">
                      <span className="md:hidden">累计播放</span>
                      <div aria-hidden="true" className="h-1.5 flex-1 bg-ink/5">
                        <div className="h-full bg-wine/65" style={{ width: (sample.views ?? 0) * 100 / max + "%" }} />
                      </div>
                      {metric(sample.views)}
                    </div>
                  </td>
                  <td className="order-2 text-wine md:px-3 md:py-2">
                    <span className="md:hidden">增量 </span>{signed(viewChange(sample.views, snapshots[index + 1]?.views))}
                  </td>
                  {([["触达", sample.reach], ["点赞", sample.likes], ["评论", sample.comments], ["分享", sample.shares]] as const).map(([label, value]) => (
                    <td key={label} className={"order-2 md:table-cell md:px-3 md:py-2" + (value == null ? " hidden" : "")}>
                      <span className="md:hidden">{label} </span>{metric(value)}
                    </td>
                  ))}
                  <td className="text-muted md:px-3 md:py-2">{sample.origin === "manual" ? "历史补录" : "自动采集"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}

type Filter = { days?: string; platform?: string; sort?: string; page?: string };

export default async function AdminVideosPage({ searchParams }: { searchParams: Promise<Filter> }) {
  const params = await searchParams;
  const days = params.days === "1" ? 1 : params.days === "30" ? 30 : 7;
  const platform = SOCIAL_PLATFORMS.find(value => value === params.platform);
  const sort = params.sort === "views" || params.sort === "visits" ? params.sort : "recent";
  const now = new Date();
  const from = analyticsRangeStart(days, now);
  const to = analyticsDay(now);
  const scans = platformScans(now);
  const { videos, totals, channels } = videoReport(from, to, platform);
  const site = appUrl();
  if (sort === "visits") videos.sort((a, b) => (b.traffic?.visits ?? -1) - (a.traffic?.visits ?? -1));
  if (sort === "views") videos.sort((a, b) => (b.snapshots[0]?.views ?? -1) - (a.snapshots[0]?.views ?? -1));
  const pages = Math.max(1, Math.ceil(videos.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.page)) || 1));
  const visible = videos.slice((page - 1) * pageSize, page * pageSize);
  function href(changes: Filter) {
    const query = new URLSearchParams({ days: String(days), platform: platform ?? "all", sort, ...changes });
    return "/admin/videos?" + query;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">视频推广</h1>
          <p className="mt-2 text-sm text-muted">站内访问 · {from === to ? to : from + " 至 " + to} · 北京时间</p>
        </div>
        <PeriodNav days={days} href={value => href({ days: String(value) })} />
      </div>

      <nav aria-label="推广平台" className="mt-5 flex gap-5 text-sm sm:gap-7">
        {(["all", ...SOCIAL_PLATFORMS] as const).map(value => {
          const active = value === (platform ?? "all");
          return <Link key={value} href={href({ platform: value })} aria-current={active ? "page" : undefined}
            className={"border-b-2 pb-2 " + (active ? "border-wine font-semibold text-wine" : "border-transparent text-muted hover:text-ink")}>
            {value === "all" ? "全部平台" : SOCIAL_NAMES[value]}
          </Link>;
        })}
      </nav>
      <section aria-label="推广成效" className="border border-ink/10 bg-paper">
        <dl className="grid grid-cols-2 gap-y-4 py-5 sm:grid-cols-4 sm:divide-x sm:divide-ink/10">
          {[
            ["到站访问", totals.visits], ["开始体验", totals.attempts],
            ["查看结果", totals.results], ["点击付款", totals.checkouts],
          ].map(([label, value]) => (
            <div key={label} className="px-4 sm:px-6">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 text-3xl font-semibold tabular-nums text-wine">
                {metric(Number(value))}
                {label === "开始体验" && <span className="text-xs font-normal text-muted">体验率 {startRate(totals)}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto border-t border-ink/10 px-4 py-1 sm:px-6">
          <table className="w-full min-w-[18rem] text-right text-xs tabular-nums sm:text-sm">
            <caption className="sr-only">不同推广入口的站内转化</caption>
            <thead className="text-muted"><tr>
              {[["推广入口", "入口"], ["到站访问", "到站"], ["开始体验", "开始"], ["体验率", "体验率"], ["查看结果", "结果"], ["点击付款", "点付款"]].map(([label, short]) => (
                <th key={label} scope="col" className="py-2 font-normal first:text-left">
                  <span className="hidden sm:inline">{label}</span><span className="sm:hidden">{short}</span>
                </th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-ink/10">
              {([
                ["视频专属链接", "视频链接", channels.video], ["账号主页链接", "主页链接", channels.profile], ["其他或未知标记", "其他", channels.other],
              ] as const).map(([label, short, row]) => (
                <tr key={label}>
                  <th scope="row" className="py-2 text-left font-medium">
                    <span className="hidden sm:inline">{label}</span><span className="sm:hidden">{short}</span>
                  </th>
                  <td>{metric(row.visits)}</td>
                  <td>{metric(row.attempts)}</td>
                  <td className="font-medium text-wine">{startRate(row)}</td>
                  <td>{metric(row.results)}</td>
                  <td>{metric(row.checkouts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-2 text-xs leading-5 text-muted">按浏览器每天首次来源统计。体验包含生日解读、月相、人格、星座及合盘。直接打开结果页也会计入查看结果。</p>

      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">自动采集</h2>
        <span className="text-xs text-muted">每天 {SOCIAL_SYNC_TIME}（北京时间）</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {scans.filter(scan => !platform || scan.platform === platform).map(scan => {
          const { platform: source, state, configured, handle, label, hint, warning } = scan;
          const provider = handle ? "HasData · @" + handle : SOCIAL_NAMES[source] + " 官方接口";
          const success = state?.status === "ok" || state?.status === "partial";
          return (
            <section key={source} className={"min-w-0 border border-ink/10 bg-paper p-4 sm:p-5 " + (platform ? "lg:col-span-2" : "")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{SOCIAL_NAMES[source]}</h3>
                <span className={"flex items-center gap-2 text-xs " + (warning ? "text-amber-900" : configured ? "text-emerald-800" : "text-muted")}>
                  <span className="h-2 w-2 rounded-full bg-current" />{label}
                </span>
              </div>
              <p className="mt-2 break-words text-xs leading-5 text-muted">
                {configured ? provider : "配置接口后，定时任务会自动采集公开视频。"}
                {handle && " · 每次最多 12 条短视频"}
              </p>
              {state && <p className="mt-1 text-xs tabular-nums text-muted">
                {state.status === "running" ? "开始于 " : "最近扫描 "}{adminTime(state.finished_at ?? state.started_at)}
                {success && " · 已保存 " + state.total + " 条"}
              </p>}
              {hint && <p className="mt-1 text-xs text-amber-900">{hint}</p>}
              <div className="mt-4 flex flex-wrap items-start gap-2">
                {configured && <SyncSocialButton platform={source} label={SOCIAL_NAMES[source]} />}
                <PromotionLink url={promotionLink(site, source, "profile")} label="复制主页链接" />
              </div>
            </section>
          );
        })}
      </div>

      <div className="mb-2 mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">视频表现 <span className="ml-1 text-sm font-normal text-muted">{videos.length} 条</span></h2>
        {videos.length > 1 && <nav aria-label="视频排序" className="flex gap-4 text-xs">
          {Object.entries(sortOptions).map(([key, name]) => (
            <Link key={key} href={href({ sort: key })} aria-current={key === sort ? "page" : undefined}
              className={key === sort ? "font-semibold text-wine underline underline-offset-4" : "text-muted hover:text-wine"}>{name}</Link>
          ))}
        </nav>}
      </div>
      <p className="mb-3 text-xs leading-5 text-muted">播放和互动为最近采集的累计值，增量对比前一次快照。只有使用视频专属链接的访客才能归到单条视频。</p>
      {visible.length ? (
        <ul className="divide-y divide-ink/15 border border-ink/10 bg-paper">
          {visible.map(post => {
            const [latest, previous] = post.snapshots;
            const scan = scans.find(item => item.platform === post.platform);
            const stale = latest && scan?.configured && scan.state?.finished_at && latest.day < analyticsDay(new Date(scan.state.finished_at));
            const stats = [
              ["累计播放", metric(latest?.views)], ["播放增量", signed(post.change)],
              ["点赞", metric(latest?.likes)], ["评论", metric(latest?.comments)],
              ["到站访问", metric(post.traffic?.visits)], ["开始体验", metric(post.traffic?.attempts)],
              ["查看结果", metric(post.traffic?.results)], ["点击付款", metric(post.traffic?.checkouts)],
            ];
            return (
              <li key={post.platform + "/" + post.id} className="p-4 sm:p-5">
                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{SOCIAL_NAMES[post.platform]} · {adminTime(post.publishedAt).slice(0, 16)} 发布</p>
                    <a href={post.url} target="_blank" rel="noreferrer" className="mt-1 line-clamp-2 break-words font-semibold text-wine underline-offset-4 hover:underline">
                      {post.caption || "查看平台原视频"} ↗
                    </a>
                  </div>
                  {post.traffic ? <PromotionLink url={promotionLink(site, post.platform, post.campaign)} label="复制视频链接" />
                    : <span className="text-xs text-amber-900">推广标记共用，无法单独归因</span>}
                </div>
                <dl className="mt-4 grid grid-cols-4 gap-y-3 border-y border-ink/10 py-3 lg:grid-cols-8">
                  {stats.map(([label, value], index) => (
                    <div key={label} className={index >= 4 ? "text-wine" : "text-ink"}>
                      <dt className="text-xs text-muted">{label}</dt>
                      <dd className="mt-1 break-all text-base font-semibold tabular-nums sm:text-xl">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
                  <span className={stale ? "text-amber-900" : ""}>{latest ? "采集于 " + adminTime(latest.captured_at).slice(0, 16) : "暂无采集数据"}{stale && " · 本次未更新"}</span>
                  {post.traffic && post.traffic.visits > 0 && <span>体验率 {startRate(post.traffic)}</span>}
                  {previous && post.change !== null && <span>增量对比 {previous.day}</span>}
                  {latest?.reach != null && <span>触达 {metric(latest.reach)}</span>}
                  {latest?.shares != null && <span>分享 {metric(latest.shares)}</span>}
                  <span className="break-all">推广标记 {post.campaign}</span>
                </div>
                <History snapshots={post.snapshots} caption={post.caption} />
              </li>
            );
          })}
        </ul>
      ) : <p className="border border-ink/10 bg-paper px-4 py-8 text-center text-sm text-muted">暂无视频。扫描到公开视频后，播放和互动数据会自动显示在这里。</p>}
      {pages > 1 && <nav aria-label="视频分页" className="mt-5 flex justify-center gap-5 text-sm text-wine">
        {page > 1 && <Link href={href({ page: String(page - 1) })}>上一页</Link>}
        <span className="text-muted">第 {page} / {pages} 页</span>
        {page < pages && <Link href={href({ page: String(page + 1) })}>下一页</Link>}
      </nav>}
    </div>
  );
}
