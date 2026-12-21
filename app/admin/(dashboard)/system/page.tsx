import Link from "next/link";
import { SOCIAL_NAMES } from "@/lib/social";
import { platformScans } from "@/lib/social-dashboard";
import { adminTime } from "@/lib/admin-display";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { OPERATOR, PRODUCT, llmConfigured, retention, waffoConfigured } from "@/lib/config";
import { cleanupAction } from "../../actions";
import {
  countExpiredOrders,
  countWebhookEventsOlderThan,
  databaseSizeBytes,
  failedOrdersSince,
  lastWebhookEvent,
  stuckPaidCount,
  webhookEventCount,
} from "@/lib/store";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  if (days > 0) return `${days} 天 ${hours} 小时`;
  if (hours > 0) return `${hours} 小时 ${minutes} 分钟`;
  return `${minutes} 分钟`;
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink/10 py-3 last:border-0">
      <span className="text-sm text-muted">{label}</span>
      <span
        className={`border px-2 py-0.5 text-micro uppercase tracking-[0.18em] ${
          ok ? "border-green-700/30 bg-green-700/10 text-green-800" : "border-wine/30 bg-wine/10 text-wine"
        }`}
      >
        {ok ? "已配置" : "未配置"}
      </span>
    </div>
  );
}

export default async function AdminSystemPage({
  searchParams,
}: {
  searchParams: Promise<{ cleaned?: string }>;
}) {
  const { cleaned } = await searchParams;
  const policy = retention();
  const expiredOrders = countExpiredOrders(policy.previewDays, policy.paidDays);
  const expiredWebhooks = countWebhookEventsOlderThan(policy.webhookDays);
  const lastWebhook = lastWebhookEvent();
  const healthUrl = `${(process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "")}/api/health`;

  return (
    <div>
      <div className="border-b border-ink/15 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">系统设置</h1>
        <p className="mt-2 text-sm text-muted">服务状态、定时采集和数据保留</p>
      </div>

      {cleaned ? (
        <p className="mt-5 border border-green-700/30 bg-green-700/10 px-4 py-3 text-xs text-green-800">
          清理完成，已删除 {cleaned} 条过期记录。
        </p>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="min-w-0 break-words border border-ink/10 bg-paper p-5">
          <h2 className="text-lg font-semibold">服务配置</h2>
          <div className="mt-3">
            {platformScans().map(scan => (
              <Link key={scan.platform} href={"/admin/videos?platform=" + scan.platform}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 py-3 text-sm hover:underline">
                <span className="text-muted">{SOCIAL_NAMES[scan.platform]} 视频采集{scan.handle && " · HasData"}</span>
                <span className={scan.warning ? "text-amber-900" : "text-wine"}>{scan.label} →</span>
              </Link>
            ))}
            <Check ok={waffoConfigured()} label="Waffo 支付" />
            <Check ok={llmConfigured()} label="模型辅助解读" />
            <Check ok={Boolean(OPERATOR.name)} label="运营方名称" />
            <Check ok={Boolean(OPERATOR.address)} label="运营方地址" />
            <Check ok={Boolean(process.env.ALERT_WEBHOOK_URL)} label="失败告警入口" />
            <Check ok={Boolean(process.env.NEXT_PUBLIC_APP_URL)} label="公开网站地址" />
          </div>
          <p className="mt-4 text-xs leading-6 text-muted">
            客服邮箱 {PRODUCT.supportEmail}。公开网站 {process.env.NEXT_PUBLIC_APP_URL || "未设置"}。
          </p>
        </section>

        <section className="min-w-0 break-words border border-ink/10 bg-paper p-5">
          <h2 className="text-lg font-semibold">运行状态</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">健康检查</dt>
              <dd className="text-right">
                <a href="/api/health" target="_blank" rel="noreferrer" className="text-wine underline underline-offset-4">
                  /api/health
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">数据库大小</dt>
              <dd>{formatBytes(databaseSizeBytes())}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">服务运行时间</dt>
              <dd>{formatUptime(process.uptime())}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">待处理的已付款订单</dt>
              <dd>{stuckPaidCount()}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">近 7 天生成失败</dt>
              <dd>{failedOrdersSince(7)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">支付回调记录</dt>
              <dd>{webhookEventCount()}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">最近支付回调</dt>
              <dd className="text-right">
                {lastWebhook ? `${lastWebhook.event_type} · ${adminTime(lastWebhook.created_at)}` : "无"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="min-w-0 break-words border border-ink/10 bg-paper p-5">
          <h2 className="text-lg font-semibold">数据保留</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">未付款预览及待支付订单</dt>
              <dd>{policy.previewDays} 天</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">已交付及已关闭订单</dt>
              <dd>{policy.paidDays} 天</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">支付回调记录</dt>
              <dd>{policy.webhookDays} 天</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">汇总事件统计</dt>
              <dd>{policy.eventDays} 天</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">访客明细</dt>
              <dd>{policy.visitorDays} 天</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-ink/10 pt-3">
              <dt className="text-muted">已过期订单</dt>
              <dd>{expiredOrders}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">已过期回调记录</dt>
              <dd>{expiredWebhooks}</dd>
            </div>
          </dl>
          <form action={cleanupAction} className="mt-4">
            <ConfirmButton message="永久删除超过保留期限的记录？">
              立即清理
            </ConfirmButton>
          </form>
          <p className="mt-3 text-xs leading-5 text-muted">
            服务器每天清理过期记录。已付款且待交付的订单需要先处理。
          </p>
        </section>

        <section className="min-w-0 break-words border border-ink/10 bg-paper p-5">
          <h2 className="text-lg font-semibold">监控与提醒</h2>
          <div className="mt-3 space-y-3 text-sm leading-6 text-muted">
            <p>
              可用外部服务定期检查 <code className="break-all font-mono text-ink">{healthUrl || "/api/health"}</code>，并通过邮件或短信接收故障提醒。
            </p>
            <p>
              配置 <code className="font-mono text-ink">ALERT_WEBHOOK_URL</code> 可将生成失败的通知发送到 Slack 或 Discord。
            </p>
            <p>
              使用 <code className="font-mono text-ink">journalctl -u between-stars -f</code> 查看服务日志。定期检查 SQLite 备份及恢复。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
