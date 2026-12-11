export const PRODUCT = {
  brand: "Between Stars",
  tagline: "Two charts. The space between them, made readable.",
  priceCents: 990,
  priceLabel: "$9.90",
  currency: "USD",
  reportPages: 4,
  supportEmail: process.env.SUPPORT_EMAIL || "hello@betweenstars.cc",
} as const;

// Optional seller identity for the Terms page. Set these before going live where local law
// requires a name and geographic address.
export const OPERATOR = {
  name: (process.env.OPERATOR_NAME || "").trim(),
  address: (process.env.OPERATOR_ADDRESS || "").trim(),
};

// Bump this when the checkout consent text or the Terms change materially.
export const CONSENT_VERSION = "2026-12-11";

function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function retention() {
  return {
    previewDays: positiveInt(process.env.PREVIEW_RETENTION_DAYS, 30),
    paidDays: positiveInt(process.env.PAID_RETENTION_DAYS, 730),
    webhookDays: positiveInt(process.env.WEBHOOK_RETENTION_DAYS, 90),
    eventDays: positiveInt(process.env.EVENT_RETENTION_DAYS, 365),
  };
}

export function formatPrice(cents = PRODUCT.priceCents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRODUCT.currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function waffoConfigured() {
  return Boolean(
    process.env.WAFFO_MERCHANT_ID &&
      (process.env.WAFFO_PRIVATE_KEY || process.env.WAFFO_PRIVATE_KEY_BASE64) &&
      process.env.WAFFO_PRODUCT_ID,
  );
}

export function activePaymentMode(): "waffo" | "demo" {
  return waffoConfigured() ? "waffo" : "demo";
}

export function llmConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function appUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  return (configured || "http://localhost:3000").replace(/\/$/, "");
}
