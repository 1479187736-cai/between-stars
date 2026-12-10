"use client";

import { useState } from "react";
import { track } from "@/lib/track";

export function CheckoutButton({
  orderId,
  token,
  priceLabel,
}: {
  orderId: string;
  token: string;
  priceLabel: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    track("checkout_click");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, token }),
      });
      const json = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !json.url) {
        setError(json.error || "Checkout is temporarily unavailable.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("We could not start checkout. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-full bg-ink px-7 py-4 text-[0.7rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading ? "Opening checkout…" : `Get the full report — ${priceLabel}`}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-xs leading-5 text-wine">
          {error}
        </p>
      ) : null}
    </div>
  );
}
