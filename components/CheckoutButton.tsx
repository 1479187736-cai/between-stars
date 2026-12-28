"use client";

import { useState, type FormEvent } from "react";
import { track } from "@/lib/track";

export function CheckoutButton({
  orderId,
  token,
  priceLabel,
  permissionRecorded = false,
}: {
  orderId: string;
  token: string;
  priceLabel: string;
  permissionRecorded?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const emailId = `checkout-email-${orderId}`;

  async function startCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();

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
          email: email || undefined,
          thirdPartyConsent: permissionRecorded || fields.has("thirdPartyConsent"),
          immediateDeliveryConsent: fields.has("immediateDeliveryConsent"),
        }),
      });
      const json = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !json.url) {
        setError(json.error || "Checkout is temporarily unavailable.");
        setLoading(false);
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("We could not start checkout. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form className="mt-4" onSubmit={startCheckout} onChange={() => setError("")}>
      <fieldset disabled={loading} className="min-w-0 space-y-3 text-sm leading-5 text-ink/90">
        <legend className="sr-only">Confirm before checkout</legend>
        {!permissionRecorded && <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="thirdPartyConsent"
            required
            className="h-5 w-5 shrink-0 accent-wine"
          />
          <span>
            I have permission to use the other person’s birth details. See the{" "}
            <a
              href="/privacy"
              target="_blank"
              className="text-wine underline decoration-wine/30 underline-offset-4"
            >
              privacy policy
            </a>
            .
          </span>
        </label>}

        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="immediateDeliveryConsent"
            required
            className="h-5 w-5 shrink-0 accent-wine"
          />
          <span>
            I want immediate access and understand my 14-day right to withdraw ends once the report is available. See the{" "}
            <a
              href="/terms"
              target="_blank"
              className="text-wine underline decoration-wine/30 underline-offset-4"
            >
              terms
            </a>
            .
          </span>
        </label>
        <details className="border-t border-ink/10">
          <summary className="min-h-11 cursor-pointer py-3 text-wine">Add a recovery email (optional)</summary>
          <label htmlFor={emailId} className="sr-only">Recovery email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={254}
            onInvalid={(event) => {
              const details = event.currentTarget.closest("details");
              if (details) details.open = true;
            }}
            aria-describedby={`${emailId}-hint`}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 text-base text-ink placeholder:text-muted"
          />
          <p id={`${emailId}-hint`} className="mt-1.5 text-xs leading-5 text-muted">Support can use it to recover your link. Keep the link after payment to reopen your reading.</p>
        </details>
      </fieldset>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-center text-sm font-semibold text-cream transition-colors hover:bg-wine disabled:opacity-60 sm:text-base"
      >
        {loading ? "Opening checkout…" : <>Get my full reading · {priceLabel}<span aria-hidden="true">→</span></>}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-xs leading-5 text-wine">
          {error}
        </p>
      ) : null}
    </form>
  );
}
