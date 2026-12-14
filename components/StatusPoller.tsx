"use client";

import { useEffect, useState } from "react";

type StatusResponse = {
  status: string;
  stalled?: boolean;
  reportUrl: string | null;
  pdfUrl: string | null;
  shareUrl: string | null;
  storyUrl?: string | null;
  error?: string | null;
};

const LABELS: Record<string, string> = {
  preview: "Waiting for payment confirmation",
  pending: "Waiting for payment confirmation",
  paid: "Payment confirmed. Reading the charts…",
  generating: "Writing your report…",
  ready: "Your report is ready",
  failed: "Something went wrong",
  refunded: "This order was refunded",
  disputed: "This payment is under dispute",
};

export function StatusPoller({
  orderId,
  token,
  initialStatus,
}: {
  orderId: string;
  token: string;
  initialStatus: string;
}) {
  const [data, setData] = useState<StatusResponse>({
    status: initialStatus,
    reportUrl: null,
    pdfUrl: null,
    shareUrl: null,
  });
  const [attempts, setAttempts] = useState(0);
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    setData((current) => ({ ...current, status: "generating", error: null }));
    try {
      const response = await fetch(`/api/orders/${orderId}/retry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await response.json()) as StatusResponse;
      if (json.reportUrl) {
        setData({ ...json, status: "ready" });
      } else if (json.status === "generating" || json.status === "paid") {
        // Generation is already running elsewhere; keep polling instead of showing a failure.
        setData((current) => ({ ...current, status: "generating", error: null }));
      } else {
        setData((current) => ({ ...current, status: "failed", error: json.error }));
      }
    } catch {
      setData((current) => ({ ...current, status: "failed", error: "Retry failed. Please contact us." }));
    } finally {
      setRetrying(false);
    }
  }

  useEffect(() => {
    if (data.status === "ready" || data.status === "failed" || data.status === "refunded" || data.status === "disputed") return;

    const controller = new AbortController();
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}?token=${encodeURIComponent(token)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) return;
        const json = (await response.json()) as StatusResponse;
        setData(json);
        setAttempts((count) => count + 1);
      } catch {
        // Keep polling through a transient network error.
      }
    }, 2000);

    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [data.status, orderId, token]);

  const ready = data.status === "ready" && data.reportUrl;
  const failed = data.status === "failed";
  const refunded = data.status === "refunded";
  const disputed = data.status === "disputed";
  const paused = failed || refunded || disputed;

  return (
    <div>
      <div className="flex items-center gap-3 border-y border-ink/15 py-4">
        <span
          className={
            ready
              ? "h-2.5 w-2.5 rounded-full bg-wine"
              : paused
                ? "h-2.5 w-2.5 rounded-full bg-ink/30"
                : "h-2.5 w-2.5 animate-pulse rounded-full bg-gold"
          }
        />
        <p className="text-sm text-ink">{LABELS[data.status] ?? "Working on it…"}</p>
      </div>

      {!ready && !paused ? (
        <p className="mt-4 text-xs leading-6 text-muted">
          This usually takes under a minute. Keep this page open; it updates automatically. If you paid in
          another tab, this page will catch up.
        </p>
      ) : null}

      {refunded ? (
        <p className="mt-4 text-xs leading-6 text-muted">
          This order was refunded, so the report is no longer available. If you think this is a mistake,
          reply to your receipt email and we will take a look.
        </p>
      ) : null}

      {disputed ? (
        <p className="mt-4 text-xs leading-6 text-muted">
          A payment dispute was opened with the card issuer, so access is paused while the case is reviewed.
          If you believe this is a mistake, reply to your receipt email and we will help.
        </p>
      ) : null}

      {failed ? (
        <div className="mt-5 border border-wine/30 bg-blush/30 p-4 text-sm leading-6 text-wine">
          <p>{data.error || "We could not finish the report. Please contact us and we will make it right."}</p>
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            className="mt-3 rounded-full border border-wine/40 px-5 py-2 text-[0.62rem] uppercase tracking-[0.16em] text-wine transition-colors hover:bg-wine hover:text-cream disabled:opacity-60"
          >
            {retrying ? "Trying again…" : "Try generation again"}
          </button>
        </div>
      ) : null}

      {!ready && !paused && data.stalled ? (
        <div className="mt-5 border border-wine/30 bg-blush/30 p-4 text-sm leading-6 text-wine">
          <p>
            Generation stopped before it finished. You can restart it below. If it stalls again, reply to
            your receipt with the order reference and we will finish it manually.
          </p>
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            className="mt-3 rounded-full border border-wine/40 px-5 py-2 text-[0.62rem] uppercase tracking-[0.16em] text-wine transition-colors hover:bg-wine hover:text-cream disabled:opacity-60"
          >
            {retrying ? "Trying again…" : "Try generation again"}
          </button>
        </div>
      ) : null}

      {ready ? (
        <div className="mt-7">
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={data.reportUrl!}
              className="inline-flex items-center justify-center rounded-full bg-ink px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine"
            >
              Open your report
            </a>
            <a
              href={data.pdfUrl!}
              className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:border-wine hover:text-wine"
            >
              Download PDF
            </a>
            {data.shareUrl ? (
              <a
                href={data.shareUrl}
                download
                className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:border-wine hover:text-wine"
              >
                Share card
              </a>
            ) : null}
            {data.storyUrl ? (
              <a
                href={data.storyUrl}
                download
                className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:border-wine hover:text-wine"
              >
                Story card
              </a>
            ) : null}
          </div>
          <p className="mt-4 text-xs leading-6 text-muted">
            Your report is ready above. Use the links to view it, download the PDF, or save the share card.
          </p>
        </div>
      ) : null}

      {!ready && !paused && attempts > 45 ? (
        <p className="mt-4 text-xs leading-6 text-wine">
          This is taking longer than usual. Contact us with your order reference and we will finish it
          manually.
        </p>
      ) : null}
    </div>
  );
}
