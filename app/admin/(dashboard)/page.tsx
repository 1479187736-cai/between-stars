import { typeList } from "@/lib/connection";
import { PeriodNav } from "@/components/admin/PeriodNav";
import { platformScans } from "@/lib/social-dashboard";
import { SOCIAL_NAMES } from "@/lib/social";
import { topics, topicKeys } from "@/lib/topics";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminTime, startRate } from "@/lib/admin-display";
import { analyticsDay, analyticsRangeStart } from "@/lib/analytics-day";
import { activePaidCount, failedOrdersSince, recentOrders, stuckPaidCount, trafficOverview } from "@/lib/store";
import { TRAFFIC_SOURCES, TRAFFIC_STEPS } from "@/lib/traffic";

const countries = new Intl.DisplayNames(["zh-CN"], { type: "region", fallback: "none" });
const DEVICES: Record<string, string> = {
  "instagram-app": "Instagram 内置浏览器",
  "tiktok-app": "TikTok 内置浏览器",
  "facebook-app": "Facebook 内置浏览器",
  desktop: "电脑",
  mobile: "手机",
  tablet: "平板",
  unknown: "未知设备",
};

const landingNames: Record<string, string> = {
  "/": "首页",
  "/relationships": "双人关系测试",
  "/this-week": "每周双人问答",
  "/moon-match": "月相配对",
  "/love-quiz": "爱情人格测试",
  "/compatibility": "星座配对",
  "/compatibility/*": "星座配对详情",
  "/types": "关系类型图鉴",
  "/types/*": "关系类型详情",
  "/questions/curious": "专题 · 好奇",
  "/questions/crush": "专题 · 暗恋",
  "/questions/complicated": "专题 · 暧昧",
  "/questions/together": "专题 · 恋爱中",
  "/questions/ex": "专题 · 前任",
  "/questions/again": "专题 · 分分合合",
  "/questions/contrast": "专题 · 关系反差",
  "/sample": "样例报告",
  "/create": "合盘表单",
  "/preview/*": "合盘预览",
  "/checkout/*": "付款页",
  "/success/*": "付款成功页",
  "/report/*": "完整报告",
  "/privacy": "隐私政策",
  "/terms": "服务条款",
};

const funnel = [
  ["portrait_view", "打开个人首页"],
  ["portrait_example", "体验示例"],
  ["portrait_start", "填写个人生日"],
  ["portrait_result", "查看个人画像"],
  ["portrait_explore", "深入探索画像"],
  ["portrait_share", "分享个人卡片"],
  ["quick_start", "填写双人生日"],
  ["quick_result", "看到生日解读"],
  ["quick_share", "分享或下载卡片"],
  ["create_click", "点击详细合盘"],
  ["create_view", "打开表单"],
  ["form_start", "开始填写"],
  ["form_submit", "提交表单"],
  ["preview_view", "打开预览"],
  ["checkout_click", "点击付款"],
  ["report_view", "打开完整报告"],
] as const;

function countryLabel(code: string | null) {
  return code ? countries.of(code) ?? code : "未知";
}

function sourceLabel(code: string | null) {
  return code ? TRAFFIC_SOURCES[code] ?? "未知" : "无历史明细";
}

const tools = [
  ["moon", "月相配对"],
  ["quiz", "爱情人格测试"],
  ["zodiac", "星座配对"],
] as const;

const portraitSteps = funnel.filter(([key]) => key.startsWith("portrait_")).reverse();

function activity(steps: number) {
  if (steps & TRAFFIC_STEPS.report_view) return "已打开完整报告";
  if (steps & TRAFFIC_STEPS.checkout_click) return "已点击付款";
  if (steps & TRAFFIC_STEPS.preview_view) return "已打开预览";
  if (steps & TRAFFIC_STEPS.form_error) return "预览请求失败";
  if (steps & TRAFFIC_STEPS.form_invalid) return "表单校验未通过";
  if (steps & TRAFFIC_STEPS.form_submit) return "已提交表单";
  if (steps & TRAFFIC_STEPS.form_start) return "已开始填写";
  if (steps & TRAFFIC_STEPS.create_view) return "已打开表单";
  if (steps & TRAFFIC_STEPS.create_click) return "已点击免费预览";
  if (steps & TRAFFIC_STEPS.quick_share) return "已分享或下载卡片";
  if (steps & TRAFFIC_STEPS.quick_result) return "已看到生日解读";
  for (const [key, name] of tools) {
    if (steps & TRAFFIC_STEPS[`${key}_share`]) return name + " · 已分享或下载";
    if (steps & TRAFFIC_STEPS[`${key}_result`]) return name + " · 已查看结果";
    if (steps & TRAFFIC_STEPS[`${key}_start`]) return name + " · 已开始";
  }
  for (const [key, label] of portraitSteps) {
    if (Math.floor(steps / TRAFFIC_STEPS[key]) % 2) return label;
  }
  if (steps & TRAFFIC_STEPS.quick_invalid) return "生日校验未通过";
  if (steps & TRAFFIC_STEPS.quick_start) return "已开始输入生日";
  for (const [key, name] of tools) {
    if (steps & TRAFFIC_STEPS[`${key}_view`]) return name + " · 已打开";
  }
  return steps & TRAFFIC_STEPS.sample_view ? "已查看样例" : "已访问";
}

export default async function AdminOverviewPage({ searchParams }: {
  searchParams: Promise<{ days?: string }>;
}) {
  const params = await searchParams;
  const days = params.days === "1" ? 1 : params.days === "30" ? 30 : 7;
  const now = new Date();
  const from = analyticsRangeStart(days, now);
  const to = analyticsDay(now);
  const { counts, previews, orders, entries, sources, regions, events: totals } = trafficOverview(from, to);
  const conversion = [
    ["访问 → 开始简测", counts.quick_start, counts.visits, 30],
    ["开始 → 看到结果", counts.completed, counts.quick_start, 70],
    ["结果 → 打开合盘", counts.continued, counts.quick_result, 20],
    ["结果 → 保存或分享", counts.shared, counts.quick_result, 5],
    ["预览 → 点击购买", counts.buying, counts.preview_view, 5],
  ] as const;
  const warnings = platformScans(now).filter(scan => scan.warning);
  const recent = recentOrders(5);
  const stuck = stuckPaidCount(5);
  const failed = failedOrdersSince(7);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">流量与转化</h1>
          <p className="mt-2 text-sm text-muted">{from === to ? to : `${from} 至 ${to}`} · 北京时间</p>
        </div>
        <PeriodNav days={days} href={value => "/admin?days=" + value} />
      </div>

      {warnings.length > 0 && (
        <Link href={"/admin/videos?days=" + days} className="mt-4 flex flex-wrap justify-between gap-2 border border-amber-800/20 bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:underline">
          <span>{warnings.map(scan => SOCIAL_NAMES[scan.platform] + " · " + scan.label).join("　")}</span>
          <span>查看采集状态 →</span>
        </Link>
      )}

      <dl className="mt-5 grid grid-cols-2 divide-x divide-y divide-ink/10 border border-ink/10 bg-paper sm:grid-cols-4 sm:divide-y-0">
        {[
          ["访客记录", counts.visits],
          ["开始体验", counts.attempts],
          ["查看结果", counts.results],
          ["生成合盘预览", previews],
        ].map(([label, value]) => (
          <div key={label} className="p-4 sm:p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 text-3xl font-semibold tabular-nums">
              {value}
              {label === "开始体验" && <span className="text-xs font-normal text-muted">体验率 {startRate(counts)}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs leading-5 text-muted">
        访客按浏览器和日期去重，并排除已登录管理员和可识别的爬虫。体验包含生日、月相、人格、星座和合盘，直接打开结果页也计入查看结果。合盘预览按实际创建的订单计数。
        {counts.detailed < counts.visits ? ` 其中 ${counts.visits - counts.detailed} 条旧记录没有访问明细。` : ""}
      </p>

      <section className="mt-6 border border-ink/10 bg-paper p-4 sm:p-5">
        <h2 className="text-lg font-semibold">个人探索</h2>
        <dl className="my-4 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {[
            ["打开首页 → 开始", counts.portraitStarted, counts.portrait_view],
            ["开始 → 查看画像", counts.portraitCompleted, counts.portrait_start],
            ["画像 → 深入探索", counts.portraitExplored, counts.portrait_result],
            ["画像 → 分享或下载", counts.portraitShared, counts.portrait_result],
          ].map(([label, attempts, visits]) => <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="my-1 text-2xl font-semibold tabular-nums">{startRate({ attempts: Number(attempts), visits: Number(visits) })}</dd>
            <dd className="text-xs text-muted">{attempts} / {visits}</dd>
          </div>)}
        </dl>
        <p className="text-xs text-muted">同一浏览器按天去重。深入探索指切换个人解读或回答情境题。示例单独统计，不计入个人结果。</p>
      </section>

      <section className="mt-6 border border-ink/10 bg-paper p-4 sm:p-5">
        <h2 className="text-lg font-semibold">双人简测与购买意向</h2>
        <dl className="my-4 grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-5">
          {conversion.map(([label, attempts, visits, goal]) => <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="my-1 text-2xl font-semibold tabular-nums">{startRate({ attempts, visits })}</dd>
            <dd className="text-xs text-muted">{attempts} / {visits} · 目标 ≥ {goal}%</dd>
          </div>)}
        </dl>
        <p className="text-xs leading-5 text-muted">按同一浏览器同一天内同时发生两项行为统计，不区分先后。首项分母为全站访客记录；末项含所有预览入口，点击购买不等于支付成功。目标为内部假设。</p>
      </section>

      <section className="mt-6 border border-ink/10 bg-paper p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Waffo 实付与交付</h2>
        <dl className="my-4 grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["正式预览", orders.live], ["有效实付", orders.paid],
            ["预览 → 实付", startRate({ attempts: orders.paid, visits: orders.live })],
            ["已交付", orders.delivered], ["已退款", orders.refunded], ["争议中", orders.disputed],
          ].map(([label, value]) => <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="my-1 text-2xl font-semibold tabular-nums">{value}</dd>
          </div>)}
        </dl>
        <p className="text-xs leading-5 text-muted">按所选日期内创建的正式预览统计当前订单状态。有效实付包含生成中和生成失败的已付款订单，扣除退款及争议中的订单。演示订单已排除。</p>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 border border-ink/10 bg-paper p-4 sm:p-5">
          <h2 className="text-lg font-semibold">访客操作</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            {funnel.map(([key, label]) => (
              <div key={key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2">
                <dt className="text-muted">{label}</dt>
                <div aria-hidden="true" className="h-2 bg-ink/5">
                  <div className="h-full bg-wine/75" style={{ width: `${100 * counts[key] / Math.max(1, counts.visits)}%` }} />
                </div>
                <dd className="text-right font-semibold tabular-nums">{counts[key]}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 pt-3 text-xs text-muted">
            <div className="flex gap-2"><dt>生日校验未通过</dt><dd>{counts.quick_invalid}</dd></div>
            <div className="flex gap-2"><dt>查看样例</dt><dd>{counts.sample_view}</dd></div>
            <div className="flex gap-2"><dt>表单校验未通过</dt><dd>{counts.form_invalid}</dd></div>
            <div className="flex gap-2"><dt>预览请求失败</dt><dd>{counts.form_error}</dd></div>
          </dl>
        </section>

        <section className="min-w-0 border border-ink/10 bg-paper p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">国家或地区</h2>
            <span className="text-xs text-muted">按网络位置估算</span>
          </div>
          {regions.length ? (
            <dl className="mt-2 divide-y divide-ink/10 text-sm">
              {regions.map(({ country, visits }) => (
                <div key={country ?? "unknown"} className="flex justify-between gap-2 py-2">
                  <dt>{countryLabel(country)}</dt><dd className="tabular-nums">{visits}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="mt-4 text-sm text-muted">这段时间还没有访问记录。</p>}
          {!process.env.ANALYTICS_COUNTRY_HEADER && !process.env.ANALYTICS_COUNTRY_DB ? (
            <p className="mt-3 text-xs leading-5 text-muted">服务器尚未配置国家或地区识别。</p>
          ) : null}
          {process.env.ANALYTICS_COUNTRY_DB ? (
            <a href="https://db-ip.com" className="mt-3 inline-block text-xs text-muted underline underline-offset-4">IP 地理数据来自 DB-IP</a>
          ) : null}
          <h2 className="mt-6 border-t border-ink/10 pt-4 text-lg font-semibold">感兴趣的主题</h2>
          <p className="mt-1 text-xs text-muted">按主动切换或生成解读统计，一位访客可以体验多个主题。</p>
          <dl className="mt-2 divide-y divide-ink/10 text-sm">
            {topicKeys.map(key => <div key={key} className="flex justify-between py-2">
              <dt>{topics[key].admin}</dt><dd>{counts[`topic_${key}`]}</dd>
            </div>)}
          </dl>
        </section>
      </div>

      <section className="mt-5 border border-ink/10 bg-paper">
        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-lg font-semibold">生日简测类型与全站卡片分享</h2>
          <p className="mt-1 text-xs text-muted">按所选周期内的事件次数统计，不去重。保存为下载点击，系统分享不代表实际发布。</p>
          <dl className="my-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {typeList.map(type => <div key={type.slug} className="flex justify-between"><dt>{type.name}</dt><dd>{totals.get(`type_${type.slug}`) ?? 0}</dd></div>)}
          </dl>
          <p className="mb-6 text-sm">新版卡片：保存 {totals.get("card_download") ?? 0} · 系统分享 {totals.get("card_native") ?? 0} · 其中双盘卡 {totals.get("chart_share") ?? 0}</p>
          <h2 className="text-lg font-semibold">免费工具使用情况</h2>
          <p className="mt-1 text-xs leading-5 text-muted">按浏览器每日去重。查看率为看到结果的访客占打开工具访客的比例，包含直接访问配对详情的访客。</p>
        </div>
        <div className="overflow-x-auto px-4 pb-2 sm:px-5">
          <table className="w-full min-w-[32rem] text-right text-sm tabular-nums">
            <thead className="text-muted [&_th]:pb-3"><tr>
              <th className="text-left">工具</th><th>打开</th><th>开始操作</th><th>查看结果</th><th>查看率</th><th>分享或下载</th>
            </tr></thead>
            <tbody>{tools.map(([key, name]) => {
              const views = counts[`${key}_view`];
              const results = counts[`${key}_result`];
              return <tr key={key} className="border-t border-ink/10">
                <th className="py-3 text-left font-medium">{name}</th>
                <td>{views}</td><td>{counts[`${key}_start`]}</td><td>{results}</td>
                <td>{views ? (100 * results / views).toFixed(1) + "%" : "—"}</td>
                <td>{counts[`${key}_share`]}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 border border-ink/10 bg-paper">
        <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <h2 className="text-lg font-semibold">流量来源</h2>
          <Link href={"/admin/videos?days=" + days} className="text-sm text-wine underline-offset-4 hover:underline">视频推广成效 →</Link>
        </div>
        {sources.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[62rem] text-left text-sm">
              <thead className="border-y border-ink/10 bg-cream/60 text-xs text-muted">
                <tr>{["来源", "推广活动", "访问", "开始体验", "查看结果", "个人画像", "双人解读", "填写合盘", "打开合盘预览", "点击付款", "打开完整报告"].map((label) => (
                  <th key={label} scope="col" className="px-4 py-2 font-medium">{label}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {sources.map((row) => (
                  <tr key={`${row.source}/${row.campaign}`}>
                    <td className="px-4 py-2">{sourceLabel(row.source)}</td>
                    <td className="max-w-[18rem] break-all px-4 py-2 font-mono text-xs">{row.campaign ?? "—"}</td>
                    <td className="px-4 py-2 tabular-nums">{row.visits}</td>
                    <td className="px-4 py-2 tabular-nums">{row.attempts}</td>
                    <td className="px-4 py-2 tabular-nums">{row.results}</td>
                    <td className="px-4 py-2 tabular-nums">{row.portraits}</td>
                    <td className="px-4 py-2 tabular-nums">{row.readings}</td>
                    <td className="px-4 py-2 tabular-nums">{row.starts}</td>
                    <td className="px-4 py-2 tabular-nums">{row.previews}</td>
                    <td className="px-4 py-2 tabular-nums">{row.checkouts}</td>
                    <td className="px-4 py-2 tabular-nums">{row.reports}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="px-4 pb-5 text-sm text-muted sm:px-5">这段时间还没有来源数据。</p>}
      </section>

      <section className="mt-5 border border-ink/10 bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5">
          <h2 className="text-lg font-semibold">访问明细</h2>
          <p className="text-xs text-muted">最近 {entries.length} 条 · 每日首次访问</p>
        </div>
        {entries.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[53rem] text-left text-sm">
              <thead className="border-y border-ink/10 bg-cream/60 text-xs text-muted">
                <tr>{["进入时间", "国家或地区", "来源", "设备", "入口", "访客操作"].map((label) => (
                  <th key={label} scope="col" className="px-4 py-2 font-medium">{label}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {entries.map((entry, index) => (
                  <tr key={index}>
                    <td className="whitespace-nowrap px-4 py-2 text-xs tabular-nums">{entry.first_seen_at ? adminTime(entry.first_seen_at) : entry.day}</td>
                    <td className="px-4 py-2">{countryLabel(entry.country)}</td>
                    <td className="max-w-xs px-4 py-2">
                      {sourceLabel(entry.source)}
                      {entry.referrer || entry.campaign ? <span className="block break-all text-xs text-muted">{[entry.referrer, entry.campaign].filter(Boolean).join(" · ")}</span> : null}
                    </td>
                    <td className="px-4 py-2">{entry.device ? DEVICES[entry.device] ?? "—" : "—"}</td>
                    <td className="px-4 py-2">{entry.landing ? landingNames[entry.landing] ?? entry.landing : "—"}</td>
                    <td className="px-4 py-2">{entry.steps ? activity(entry.steps) : entry.first_seen_at ? "已访问" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="px-4 pb-5 text-sm text-muted sm:px-5">这段时间还没有访问记录。</p>}
      </section>

      <section className="mt-5 border border-ink/10 bg-paper p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">近期订单</h2>
          <Link href="/admin/orders" className="text-sm text-wine underline-offset-4 hover:underline">查看全部 →</Link>
        </div>
        <p className="mt-2 text-sm text-muted">
          当前有效的 Waffo 付款 {activePaidCount("waffo")} 笔
          {stuck > 0 || failed > 0 ? ` · ${stuck} 笔待处理 · 近 7 天 ${failed} 份报告生成失败` : ""}
        </p>
        {recent.length ? (
          <ul className="mt-3 divide-y divide-ink/10 text-sm">
            {recent.map((order) => (
              <li key={order.id}>
                <Link href={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-wine">
                  <span className="min-w-0 truncate">{order.chartA.input.name} · {order.chartB.input.name}</span>
                  <StatusBadge status={order.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
