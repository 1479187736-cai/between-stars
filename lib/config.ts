const currency = "USD";
const priceCents = 490;
const previousPriceCents = 990;

export const PRODUCT = {
  brand: "Between Stars",
  tagline: "Two charts. The space between them, made readable.",
  priceCents,
  priceLabel: formatPrice(priceCents),
  previousPriceCents,
  currency,
  reportPages: 4,
  supportEmail: process.env.SUPPORT_EMAIL || "hello@betweenstars.cc",
} as const;

export const OPERATOR = {
  name: (process.env.OPERATOR_NAME || "Cai Grace").trim(),
  address: (process.env.OPERATOR_ADDRESS || "Guangdong, China").trim(),
};

// Bump this when the checkout consent text or the Terms change materially.
export const CONSENT_VERSION = "2026-12-24";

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
    visitorDays: positiveInt(process.env.VISITOR_RETENTION_DAYS, 30),
  };
}

export function formatPrice(cents = priceCents, minimumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits,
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
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const fallback = process.env.NODE_ENV === "production"
    ? "https://betweenstars.cc"
    : "http://localhost:3000";
  return (configured || fallback).replace(/\/$/, "");
}
