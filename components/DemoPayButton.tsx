"use client";

import { useState } from "react";

export function DemoPayButton({ orderId, token }: { orderId: string; token: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/demo/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, token }),
      });
      const json = (await response.json()) as { reportUrl?: string; error?: string };
      if (!response.ok) {
        setError(json.error || "Demo payment failed. Please try again.");
        return;
      }
      window.location.href = json.reportUrl || `/success/${orderId}?token=${token}`;
    } catch {
      setError("We could not complete the demo payment. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-full bg-ink px-7 py-4 text-[0.7rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Generating your report…" : "Complete demo payment — no charge"}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-xs leading-5 text-wine">
          {error}
        </p>
      ) : null}
    </div>
  );
}
