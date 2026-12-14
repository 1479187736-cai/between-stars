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
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink/10 py-3 last:border-0">
      <span className="text-sm text-muted">{label}</span>
      <span
        className={`border px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] ${
          ok ? "border-green-700/30 bg-green-700/10 text-green-800" : "border-wine/30 bg-wine/10 text-wine"
        }`}
      >
        {ok ? "OK" : "Missing"}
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
      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-wine">System</p>
      <h1 className="mt-2 font-serif text-4xl leading-none md:text-5xl">Health, retention and alerts.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        This page shows what the app can see. Uptime alerting belongs outside the app, because this page
        cannot warn you when the server itself is down.
      </p>

      {cleaned ? (
        <p className="mt-5 border border-green-700/30 bg-green-700/10 px-4 py-3 text-xs text-green-800">
          Cleanup finished. {cleaned} expired record{cleaned === "1" ? "" : "s"} removed.
        </p>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Configuration</h2>
          <div className="mt-3">
            <Check ok={waffoConfigured()} label="Waffo payments" />
            <Check ok={llmConfigured()} label="LLM interpretation" />
            <Check ok={Boolean(OPERATOR.name)} label="Operator name" />
            <Check ok={Boolean(OPERATOR.address)} label="Operator address" />
            <Check ok={Boolean(process.env.ALERT_WEBHOOK_URL)} label="Failure alert webhook" />
            <Check ok={Boolean(process.env.NEXT_PUBLIC_APP_URL)} label="Public app URL" />
          </div>
          <p className="mt-4 text-xs leading-6 text-muted">
            Support email: {PRODUCT.supportEmail}. Public URL: {process.env.NEXT_PUBLIC_APP_URL || "not set"}.
          </p>
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Live checks</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Health endpoint</dt>
              <dd className="text-right">
                <a href="/api/health" target="_blank" rel="noreferrer" className="text-wine underline underline-offset-4">
                  /api/health
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Database size</dt>
              <dd>{formatBytes(databaseSizeBytes())}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Process uptime</dt>
              <dd>{formatUptime(process.uptime())}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Stuck orders (paid or generating)</dt>
              <dd>{stuckPaidCount()}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Failed reports (7 days)</dt>
              <dd>{failedOrdersSince(7)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Webhook events</dt>
              <dd>{webhookEventCount()}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Last webhook</dt>
              <dd className="text-right">
                {lastWebhook ? `${lastWebhook.event_type} · ${lastWebhook.created_at.slice(0, 16)}` : "None"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Retention</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Unpaid previews / pending</dt>
              <dd>{policy.previewDays} days</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Delivered / closed orders</dt>
              <dd>{policy.paidDays} days</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Webhook delivery records</dt>
              <dd>{policy.webhookDays} days</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Anonymous counters</dt>
              <dd>{policy.eventDays} days</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-ink/10 pt-3">
              <dt className="text-muted">Expired orders now</dt>
              <dd>{expiredOrders}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Expired webhook rows</dt>
              <dd>{expiredWebhooks}</dd>
            </div>
          </dl>
          <form action={cleanupAction} className="mt-4">
            <ConfirmButton message="Delete all records older than the retention policy? This cannot be undone.">
              Run cleanup now
            </ConfirmButton>
          </form>
          <p className="mt-3 text-xs leading-5 text-muted">
            A daily cleanup runs from the server cron. Active paid or generating orders are never removed
            automatically.
          </p>
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Alerting</h2>
          <div className="mt-3 space-y-3 text-sm leading-6 text-muted">
            <p>
              Use an external uptime monitor (UptimeRobot, Better Stack, or similar) against{" "}
              <code className="font-mono text-ink">{healthUrl || "/api/health"}</code> every minute. Point
              its alert to email, Telegram, or SMS. This is the only way to hear about a dead server.
            </p>
            <p>
              Set <code className="font-mono text-ink">ALERT_WEBHOOK_URL</code> to a Slack or Discord
              webhook to receive report-generation failures automatically.
            </p>
            <p>
              Logs: <code className="font-mono text-ink">journalctl -u between-stars -f</code>. Backups:
              check the daily SQLite backup and test a restore before launch.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
