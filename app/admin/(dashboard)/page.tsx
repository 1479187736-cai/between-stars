import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { OPERATOR, PRODUCT, llmConfigured, waffoConfigured } from "@/lib/config";
import {
  activePaidCount,
  databaseSizeBytes,
  failedOrdersSince,
  lastWebhookEvent,
  orderStatusCounts,
  recentOrders,
  stuckPaidCount,
  todayFunnel,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const STATUS_ORDER = ["preview", "pending", "paid", "generating", "ready", "failed", "refunded", "disputed"];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminOverviewPage() {
  const counts = new Map(orderStatusCounts().map((row) => [row.status, row.count]));
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const recent = recentOrders(8);
  const failed = failedOrdersSince(7);
  const stuck = stuckPaidCount();
  const lastWebhook = lastWebhookEvent();
  const waffoActive = activePaidCount("waffo");
  const demoActive = activePaidCount("demo");
  const today = todayFunnel();

  const attention: { label: string; detail: string; href?: string }[] = [];
  if (!waffoConfigured()) {
    attention.push({
      label: "Waffo is not configured",
      detail: "Production checkout will return 503 until the merchant ID, key and product ID are set.",
      href: "/admin/system",
    });
  }
  if (!llmConfigured()) {
    attention.push({
      label: "LLM key is not set",
      detail: "Every paid report will use the fixed template interpretation.",
      href: "/admin/system",
    });
  }
  if (stuck > 0) {
    attention.push({
      label: `${stuck} order${stuck === 1 ? "" : "s"} stuck before delivery`,
      detail: "Open the order and regenerate it, or check the webhook logs.",
      href: "/admin/orders?status=paid",
    });
  }
  if (failed > 0) {
    attention.push({
      label: `${failed} failed report${failed === 1 ? "" : "s"} in the last 7 days`,
      detail: "Check the error on each order before regenerating.",
      href: "/admin/orders?status=failed",
    });
  }
  if (!OPERATOR.name) {
    attention.push({
      label: "Operator identity is incomplete",
      detail: "Set OPERATOR_NAME and OPERATOR_ADDRESS for the legal pages.",
    });
  }

  return (
    <div>
      <p className="text-micro uppercase tracking-[0.24em] text-wine">Overview</p>
      <h1 className="mt-2 font-serif text-4xl leading-none md:text-5xl">The operational picture.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Orders, delivery health and the settings that affect payment and report quality. This page is
        visible only after operator sign-in.
      </p>

      <section className="mt-8 border border-ink/12 bg-paper p-5" aria-label="Today's funnel">
        <h2 className="font-serif text-2xl">Today’s funnel</h2>
        <p className="mt-1 text-sm text-muted">{today.day} · UTC+8</p>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Unique visitors</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums">{today.visitors}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Free previews created</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums">{today.previews}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-muted">One visit per browser per day. Previews count each successful creation.</p>
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "All orders", value: total },
          { label: "Reports ready", value: counts.get("ready") ?? 0 },
          { label: "Waffo paid (active)", value: waffoActive },
          { label: "Demo paid (not revenue)", value: demoActive },
        ].map((card) => (
          <div key={card.label} className="border border-ink/12 bg-paper p-5">
            <p className="text-micro uppercase tracking-[0.18em] text-muted">{card.label}</p>
            <p className="mt-2 font-serif text-4xl leading-none">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="border border-ink/12 bg-paper p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Needs attention</h2>
            <Link href="/admin/system" className="text-micro uppercase tracking-[0.18em] text-wine">
              System
            </Link>
          </div>
          {attention.length === 0 ? (
            <p className="mt-4 text-sm leading-7 text-muted">
              No active warnings. Payment, generation and configuration checks look normal.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {attention.map((item) => (
                <li key={item.label} className="border-l-2 border-gold pl-4">
                  <p className="text-sm text-ink">{item.label}</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{item.detail}</p>
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="mt-1 inline-block text-micro uppercase tracking-[0.18em] text-wine"
                    >
                      Open
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">System snapshot</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Database</dt>
              <dd>{formatBytes(databaseSizeBytes())}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Waffo</dt>
              <dd>{waffoConfigured() ? "Configured" : "Missing"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">LLM</dt>
              <dd>{llmConfigured() ? "Configured" : "Template only"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Support email</dt>
              <dd className="text-right">{PRODUCT.supportEmail}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Last webhook</dt>
              <dd className="text-right">
                {lastWebhook ? `${lastWebhook.event_type} · ${lastWebhook.created_at.slice(0, 16)}` : "None"}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-8 border border-ink/12 bg-paper">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="font-serif text-2xl">Recent orders</h2>
          <Link href="/admin/orders" className="text-micro uppercase tracking-[0.18em] text-wine">
            All orders
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-micro uppercase tracking-[0.18em] text-muted">
                <tr className="border-b border-ink/10">
                  <th className="px-5 py-3 font-normal">Created</th>
                  <th className="px-5 py-3 font-normal">People</th>
                  <th className="px-5 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 font-normal">Email</th>
                  <th className="px-5 py-3 font-normal" />
                </tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order.id} className="border-b border-ink/5 last:border-0">
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-muted">
                      {order.createdAt.slice(0, 10)}
                    </td>
                    <td className="px-5 py-3">
                      {order.chartA.input.name} &amp; {order.chartB.input.name}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-3 text-xs text-muted">
                      {order.email ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-micro uppercase tracking-[0.18em] text-wine"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-6 text-xs leading-6 text-muted">
        Statuses tracked: {STATUS_ORDER.join(" · ")}. Revenue is not calculated here because refunds and
        taxes are handled by Waffo; use the Waffo dashboard for money.
      </p>
    </div>
  );
}
