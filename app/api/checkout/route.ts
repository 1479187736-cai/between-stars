import { NextResponse } from "next/server";
import { z } from "zod";
import { tokensMatch } from "@/lib/auth";
import { CONSENT_VERSION, appUrl, waffoConfigured } from "@/lib/config";
import { createCheckout } from "@/lib/payments";
import { getOrder, updateOrder } from "@/lib/store";
import type { Order } from "@/lib/types";

const Body = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(16),
  email: z.union([z.literal(""), z.string().trim().max(254).email()]).optional(),
  thirdPartyConsent: z.literal(true),
  immediateDeliveryConsent: z.literal(true),
});

function checkoutUnavailable(order: Order) {
  if (order.status === "ready") {
    return NextResponse.json({ url: `${appUrl()}/report/${order.accessToken}`, mode: order.paymentMode });
  }

  // A second click after payment must not open a second payment session.
  // A disputed order stays on the status page until the case is resolved.
  if (["paid", "generating", "failed", "disputed"].includes(order.status)) {
    return NextResponse.json({
      url: `${appUrl()}/success/${order.id}?token=${order.accessToken}`,
      mode: order.paymentMode,
    });
  }

  if (order.status === "refunded") {
    return NextResponse.json(
      { error: "This order was refunded. Please start a new reading." },
      { status: 409 },
    );
  }
}

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const order = getOrder(parsed.data.orderId);
  if (!order || !tokensMatch(order.accessToken, parsed.data.token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const unavailable = checkoutUnavailable(order);
  if (unavailable) return unavailable;

  const demoAllowed =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_CHECKOUT === "1";
  if (!waffoConfigured() && !demoAllowed) {
    return NextResponse.json(
      { error: "Checkout is not available right now. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const checkout = await createCheckout(order);
    const current = getOrder(order.id);
    if (!current) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const unavailable = checkoutUnavailable(current);
    if (unavailable) return unavailable;
    const email = parsed.data.email?.trim().toLowerCase();
    updateOrder(order.id, {
      paymentMode: checkout.mode,
      status: "pending",
      ...(email ? { email } : {}),
      consent: {
        at: new Date().toISOString(),
        version: CONSENT_VERSION,
        thirdParty: parsed.data.thirdPartyConsent,
        immediateDelivery: parsed.data.immediateDeliveryConsent,
      },
    });
    return NextResponse.json(checkout);
  } catch {
    return NextResponse.json(
      { error: "Checkout is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }
}
