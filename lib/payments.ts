import crypto from "node:crypto";
import { appUrl, lemonSqueezyConfigured } from "./config";
import type { Order } from "./types";

export async function createCheckout(order: Order): Promise<{ mode: "demo" | "lemon_squeezy"; url: string }> {
  if (!lemonSqueezyConfigured()) {
    return {
      mode: "demo",
      url: `/checkout/demo?order=${order.id}&token=${order.accessToken}`,
    };
  }

  const response = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${process.env.LEMON_SQUEEZY_API_KEY}`,
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            custom: {
              order_id: order.id,
              access_token: order.accessToken,
            },
          },
          product_options: {
            redirect_url: `${appUrl()}/success/${order.id}?token=${order.accessToken}`,
            receipt_button_text: "Open your report",
            receipt_link_url: `${appUrl()}/success/${order.id}?token=${order.accessToken}`,
          },
        },
        relationships: {
          store: {
            data: { type: "stores", id: process.env.LEMON_SQUEEZY_STORE_ID },
          },
          variant: {
            data: { type: "variants", id: process.env.LEMON_SQUEEZY_VARIANT_ID },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Lemon Squeezy checkout failed (${response.status})`);
  }

  const json = (await response.json()) as { data?: { attributes?: { url?: string } } };
  const url = json.data?.attributes?.url;
  if (!url) throw new Error("Lemon Squeezy did not return a checkout URL");

  return { mode: "lemon_squeezy", url };
}

export function verifyLemonSignature(rawBody: string, signature: string | null) {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(digest, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
