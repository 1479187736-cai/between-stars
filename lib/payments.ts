import { waffoConfigured } from "./config";
import { createWaffoCheckout } from "./waffo";
import type { Order, PaymentMode } from "./types";

export async function createCheckout(
  order: Order,
): Promise<{ mode: PaymentMode; url: string }> {
  if (waffoConfigured()) {
    return createWaffoCheckout(order);
  }

  return {
    mode: "demo",
    url: `/checkout/demo?order=${order.id}&token=${order.accessToken}`,
  };
}
