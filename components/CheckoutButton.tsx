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
  const [email, setEmail] = useState("");
  const [thirdParty, setThirdParty] = useState(false);
  const [immediate, setImmediate] = useState(false);

  async function startCheckout() {
    if (!thirdParty || !immediate) {
      setError("Please confirm both statements before continuing.");
      return;
    }
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("That email does not look right. You can also leave it blank.");
      return;
    }

    track("checkout_click");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          token,
          email: trimmedEmail || undefined,
          thirdPartyConsent: true,
          immediateDeliveryConsent: true,
        }),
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
    <div className="w-full sm:w-80">
      <label
        htmlFor={`checkout-email-${orderId}`}
        className="text-[0.6rem] uppercase tracking-[0.18em] text-muted"
      >
        Email (optional)
      </label>
      <input
        id={`checkout-email-${orderId}`}
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        maxLength={254}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-describedby={`checkout-email-hint-${orderId}`}
        placeholder="you@example.com"
        className="mt-2 w-full border border-ink/20 bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-wine"
      />
      <p id={`checkout-email-hint-${orderId}`} className="mt-1.5 text-[0.65rem] leading-5 text-muted">
        Only used if you need help recovering your link. You can leave it blank; we do not email the
        report automatically.
      </p>
      <div className="mt-4 space-y-3 text-[0.65rem] leading-5 text-ink/75">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={thirdParty}
            onChange={(event) => setThirdParty(event.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-wine"
          />
          <span>
            I confirm I have permission to use the birth details I entered for the other person. See the{" "}
            <a
              href="/privacy"
              target="_blank"
              onClick={(event) => event.stopPropagation()}
              className="text-wine underline decoration-wine/30 underline-offset-4"
            >
              privacy policy
            </a>
            .
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={immediate}
            onChange={(event) => setImmediate(event.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-wine"
          />
          <span>
            I want immediate access and understand that once the report is available, I lose the 14-day
            right to withdraw. See the{" "}
            <a
              href="/terms"
              target="_blank"
              onClick={(event) => event.stopPropagation()}
              className="text-wine underline decoration-wine/30 underline-offset-4"
            >
              terms
            </a>
            .
          </span>
        </label>
      </div>

      <button
        type="button"
        onClick={startCheckout}
        disabled={loading || !thirdParty || !immediate}
        className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-ink px-7 py-4 text-[0.7rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine disabled:cursor-not-allowed disabled:opacity-60"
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
