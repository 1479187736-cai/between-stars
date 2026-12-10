export const PRODUCT = {
  brand: "Between Stars",
  tagline: "Two charts. One deeper connection.",
  priceCents: 990,
  priceLabel: "$9.90",
  currency: "USD",
  reportPages: 4,
  supportEmail: process.env.SUPPORT_EMAIL || "hello@betweenstars.studio",
} as const;

export function formatPrice(cents = PRODUCT.priceCents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRODUCT.currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function lemonSqueezyConfigured() {
  return Boolean(
    process.env.LEMON_SQUEEZY_API_KEY &&
      process.env.LEMON_SQUEEZY_STORE_ID &&
      process.env.LEMON_SQUEEZY_VARIANT_ID,
  );
}

export function llmConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function appUrl() {
  // RENDER_EXTERNAL_URL is injected by Render, so links work before NEXT_PUBLIC_APP_URL is set.
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.RENDER_EXTERNAL_URL;
  return (configured || "http://localhost:3000").replace(/\/$/, "");
}
