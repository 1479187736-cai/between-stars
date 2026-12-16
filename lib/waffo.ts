import { WaffoPancake, verifyWebhook, type WebhookEvent, type WebhookEventData } from "@waffo/pancake-ts";
import { appUrl, PRODUCT, waffoConfigured } from "./config";
import type { Order } from "./types";

function privateKey() {
  const direct = process.env.WAFFO_PRIVATE_KEY;
  if (direct) return direct.replace(/\\n/g, "\n");
  const encoded = process.env.WAFFO_PRIVATE_KEY_BASE64;
  if (encoded) return Buffer.from(encoded, "base64").toString("utf8");
  throw new Error("Waffo private key is not configured.");
}

let cachedClient: WaffoPancake | null = null;

function client() {
  if (!waffoConfigured()) {
    throw new Error("Waffo is not configured.");
  }
  if (!cachedClient) {
    cachedClient = new WaffoPancake({
      merchantId: process.env.WAFFO_MERCHANT_ID!,
      privateKey: privateKey(),
      webhookPublicKey: process.env.WAFFO_WEBHOOK_PUBLIC_KEY || undefined,
    });
  }
  return cachedClient;
}

export async function createWaffoCheckout(order: Order): Promise<{ mode: "waffo"; url: string }> {
  const session = await client().checkout.createSession(
    {
      productId: process.env.WAFFO_PRODUCT_ID!,
      currency: PRODUCT.currency,
      language: "en",
      successUrl: `${appUrl()}/success/${order.id}?token=${order.accessToken}`,
      metadata: { orderId: order.id },
      orderMerchantExternalId: order.id,
      expiresInSeconds: 60 * 60,
    },
    // A retry or double click returns the same session instead of creating another one.
    { idempotencyKey: `checkout-${order.id}` },
  );

  if (!session.checkoutUrl) {
    throw new Error("Waffo did not return a checkout URL.");
  }

  return { mode: "waffo", url: session.checkoutUrl };
}

// Throws when the signature is missing, malformed or stale.
export function verifyWaffoWebhook(
  rawBody: string,
  signature: string | null,
): WebhookEvent<WebhookEventData> {
  const environment = process.env.WAFFO_ENV === "test" ? ("test" as const) : ("prod" as const);
  return verifyWebhook<WebhookEventData>(rawBody, signature, {
    environment,
    publicKey: process.env.WAFFO_WEBHOOK_PUBLIC_KEY || undefined,
  });
}

export function waffoEnvironment() {
  return process.env.WAFFO_ENV === "test" ? ("test" as const) : ("prod" as const);
}
