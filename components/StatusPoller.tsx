"use client";

import { useEffect, useState } from "react";
import type { OrderStatus } from "@/lib/types";

type Delivery = { reportUrl: string; pdfUrl: string };
type StatusResponse = {
  status: OrderStatus;
  stalled?: boolean;
  reportUrl?: string | null;
  pdfUrl?: string | null;
  theme?: string;
};

const TITLES: Record<OrderStatus, string> = {
  preview: "Confirming your payment…",
  pending: "Confirming your payment…",
  paid: "Creating your report…",
  generating: "Creating your report…",
  ready: "Your report is ready",
  failed: "We couldn’t finish your report",
  refunded: "This order was refunded",
  disputed: "This payment is under dispute",
};

const ACTION = "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-wine";
const TEXT_LINK = "font-medium text-wine underline decoration-wine/30 underline-offset-4 hover:decoration-wine";

export function StatusPoller({
  orderId,
  token,
  initialStatus,
  initialDelivery,
  reportName,
  theme,
  supportHref,
  previewHref,
}: {
  orderId: string;
  token: string;
  initialStatus: OrderStatus;
  initialDelivery?: Delivery;
  reportName: string;
  theme?: string;
  supportHref: string;
  previewHref?: string;
}) {
  const [data, setData] = useState<StatusResponse>({ status: initialStatus, ...initialDelivery });
  const [waitingLong, setWaitingLong] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryFailed, setRetryFailed] = useState(false);

  const statusUrl = `/api/orders/${orderId}?token=${encodeURIComponent(token)}`;
  const { status, reportUrl, pdfUrl } = data;
  const ready = status === "ready" && Boolean(reportUrl && pdfUrl);
  const paused = status === "failed" || status === "refunded" || status === "disputed";
  const confirming = status === "preview" || status === "pending";
  const active = !ready && !paused;
  const canRetry = status === "failed" || (active && data.stalled);

  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(() => setWaitingLong(true), 90_000);
    return () => window.clearTimeout(timeout);
  }, [active]);

  useEffect(() => {
    if (!active || retrying) return;

    const controller = new AbortController();
    let timer: number;
    async function poll() {
      try {
        const response = await fetch(statusUrl, { signal: controller.signal, cache: "no-store" });
        if (response.ok && !controller.signal.aborted) {
          const next: StatusResponse = await response.json();
          if (!controller.signal.aborted) setData(next);
        }
      } catch {
        // A dropped connection can recover on the next request.
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(poll, 2_000);
      }
    }
    timer = window.setTimeout(poll, 2_000);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [active, retrying, statusUrl]);

  async function retry() {
    setRetrying(true);
    setRetryFailed(false);
    try {
      const response = await fetch(`/api/orders/${orderId}/retry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const fresh = await fetch(statusUrl, { cache: "no-store" });
      if (!fresh.ok) throw new Error("Order status unavailable");
      const next: StatusResponse = await fresh.json();
      setData(next);
      setRetryFailed(!response.ok && next.status === "failed");
    } catch {
      setRetryFailed(true);
    } finally {
      setRetrying(false);
    }
  }

  return (
    <>
      <div role="status" aria-atomic="true">
        <p className="flex items-center gap-2 text-sm font-medium text-wine">
          <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${active ? "bg-gold motion-safe:animate-pulse" : "bg-wine"}`} />
          {confirming ? "Checkout" : "Private report"}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-[1.04] sm:text-5xl">
          {status === "ready" && !ready ? "Opening your report…" : TITLES[status]}
        </h1>
        <p className="mt-3 break-words text-lg font-medium leading-snug">{reportName}</p>
        {ready && (data.theme || theme) ? <p className="mt-1 text-base text-wine">{data.theme ?? theme}</p> : null}
        {confirming ? (
          <p className="mt-4 text-base leading-relaxed text-muted">
            This page updates as soon as we hear from the payment provider. If you just paid, give it a moment.
          </p>
        ) : null}
        {active && !confirming && status !== "ready" && !canRetry ? (
          <p className="mt-4 text-base leading-relaxed text-muted">
            Payment confirmed. Your reading will appear here when it&rsquo;s ready.
          </p>
        ) : null}
      </div>

      {ready ? (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={reportUrl!} className={`${ACTION} bg-ink text-cream hover:bg-wine`}>Read your report</a>
            <a href={pdfUrl!} className={`${ACTION} border border-ink/25 text-ink hover:border-wine hover:text-wine`}>Download PDF</a>
          </div>
          <a href={`${reportUrl}#share-cards`} className={`mt-4 inline-block text-sm ${TEXT_LINK}`}>Preview share cards</a>
        </>
      ) : null}

      {canRetry ? (
        <div className="mt-5 border-l-2 border-wine/40 pl-4 text-sm leading-6">
          <p>Try generating your report again. You won&rsquo;t be charged again.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={retry}
              disabled={retrying}
              className={`${ACTION} border border-wine/40 text-wine hover:border-wine disabled:opacity-60`}
            >
              {retrying ? "Trying again…" : "Retry report generation"}
            </button>
            <a href={supportHref} className={TEXT_LINK}>Contact support</a>
          </div>
          {retryFailed ? <p role="alert" className="mt-3 text-wine">The retry couldn&rsquo;t start. Please try again or contact support.</p> : null}
        </div>
      ) : null}

      {status === "refunded" || status === "disputed" ? (
        <p className="mt-5 text-base leading-relaxed text-muted">
          {status === "disputed" ? "Report access is paused during the review. " : "The report is no longer available. "}
          <a href={supportHref} className={TEXT_LINK}>Contact support</a> if you have questions.
        </p>
      ) : null}

      {active && waitingLong && !canRetry ? (
        <div className="mt-5 text-sm leading-6 text-muted">
          <p>This is taking longer than usual. <a href={supportHref} className={TEXT_LINK}>Contact support</a> if you need help.</p>
          {confirming && previewHref ? <a href={previewHref} className={TEXT_LINK}>Return to preview</a> : null}
        </div>
      ) : null}
    </>
  );
}
