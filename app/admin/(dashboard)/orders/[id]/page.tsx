import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { appUrl, PRODUCT } from "@/lib/config";
import { getOrder } from "@/lib/store";
import { deleteOrderAction, regenerateReportAction } from "../../../actions";

export const dynamic = "force-dynamic";

function yesNo(value: boolean | undefined) {
  return value ? "Yes" : "No";
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  const base = appUrl();
  const successUrl = `${base}/success/${order.id}?token=${order.accessToken}`;
  const reportUrl = order.status === "ready" ? `${base}/report/${order.accessToken}` : "";
  const pdfUrl = order.status === "ready" ? `${base}/api/reports/${order.accessToken}/pdf` : "";
  const shareUrl = order.status === "ready" ? `${base}/api/reports/${order.accessToken}/share` : "";
  const storyUrl =
    order.status === "ready" ? `${base}/api/reports/${order.accessToken}/share?format=story` : "";
  const canRegenerate = !["preview", "pending", "refunded", "disputed"].includes(order.status);
  const emailHref = order.email
    ? `mailto:${order.email}?subject=${encodeURIComponent(
        `Your Between Stars report — ${order.id.slice(0, 8).toUpperCase()}`,
      )}&body=${encodeURIComponent(
        `You can reopen your private report here:\n\n${successUrl}\n\nThis link is private. Keep it somewhere safe.`,
      )}`
    : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/orders" className="text-[0.6rem] uppercase tracking-[0.16em] text-wine">
          ← Orders
        </Link>
        <StatusBadge status={order.status} />
      </div>

      <h1 className="mt-3 font-serif text-4xl leading-none md:text-5xl">
        {order.chartA.input.name} &amp; {order.chartB.input.name}
      </h1>
      <p className="mt-3 font-mono text-xs text-muted">{order.id}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Order</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Status</dt>
              <dd>{order.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Payment mode</dt>
              <dd>{order.paymentMode}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Email</dt>
              <dd className="text-right">{order.email ?? "Not provided"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Created</dt>
              <dd>{order.createdAt.slice(0, 16).replace("T", " ")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Updated</dt>
              <dd>{order.updatedAt.slice(0, 16).replace("T", " ")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Price</dt>
              <dd>{PRODUCT.priceLabel}</dd>
            </div>
            {order.report ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Report version</dt>
                  <dd>{order.report.interpretationMode}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Generated</dt>
                  <dd>{order.report.generatedAt.slice(0, 16).replace("T", " ")}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Overall score</dt>
                  <dd>{order.report.scores.overall}/100</dd>
                </div>
              </>
            ) : null}
          </dl>
          {order.error ? (
            <p className="mt-4 border-l-2 border-wine pl-3 text-xs leading-5 text-wine">{order.error}</p>
          ) : null}
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Delivery links</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            These links are private. Anyone with a link can open the report.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyLinkButton url={successUrl} label="Copy success link" />
            {reportUrl ? <CopyLinkButton url={reportUrl} label="Copy report link" /> : null}
            {pdfUrl ? <CopyLinkButton url={pdfUrl} label="Copy PDF link" /> : null}
            {shareUrl ? <CopyLinkButton url={shareUrl} label="Copy share card" /> : null}
            {storyUrl ? <CopyLinkButton url={storyUrl} label="Copy story card" /> : null}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-[0.65rem] uppercase tracking-[0.14em] text-wine">
            {reportUrl ? <a href={reportUrl} target="_blank" rel="noreferrer">Open report</a> : null}
            {pdfUrl ? <a href={pdfUrl} target="_blank" rel="noreferrer">Open PDF</a> : null}
            {emailHref ? <a href={emailHref}>Email the link</a> : null}
          </div>
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Consent record</h2>
          {order.consent ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Recorded</dt>
                <dd>{order.consent.at.slice(0, 16).replace("T", " ")}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Version</dt>
                <dd>{order.consent.version}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Third-party permission</dt>
                <dd>{yesNo(order.consent.thirdParty)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Immediate delivery</dt>
                <dd>{yesNo(order.consent.immediateDelivery)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm leading-7 text-muted">
              No consent record on this order. Orders created before consent recording was added will
              not have one.
            </p>
          )}
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">Birth details</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            Private data, shown only inside the operator area. Delete the order when support is done if
            the buyer asks.
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer text-[0.65rem] uppercase tracking-[0.14em] text-wine">
              Show entered details
            </summary>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              {[
                { label: "Person A", input: order.chartA.input },
                { label: "Person B", input: order.chartB.input },
              ].map(({ label, input }) => (
                <div key={label}>
                  <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">{label}</p>
                  <p className="mt-1">{input.name}</p>
                  <p className="text-xs text-muted">
                    {input.date} · {input.timeKnown ? input.time : "time unknown"}
                  </p>
                  <p className="text-xs text-muted">
                    {input.city}, {input.country}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
        {canRegenerate ? (
          <form action={regenerateReportAction}>
            <input type="hidden" name="orderId" value={order.id} />
            <button
              type="submit"
              className="rounded-full bg-ink px-5 py-2 text-[0.6rem] uppercase tracking-[0.14em] text-cream hover:bg-wine"
            >
              Regenerate report
            </button>
          </form>
        ) : (
          <p className="text-xs text-muted">
            Refunded and disputed orders cannot be regenerated.
          </p>
        )}

        <a
          href="https://pancake.waffo.ai"
          target="_blank"
          rel="noreferrer"
          className="text-[0.6rem] uppercase tracking-[0.14em] text-wine"
        >
          Refund in Waffo
        </a>

        <form action={deleteOrderAction} className="ml-auto">
          <input type="hidden" name="orderId" value={order.id} />
          <ConfirmButton message="Delete this order, report and birth details permanently?">
            Delete data
          </ConfirmButton>
        </form>
      </div>
    </div>
  );
}
