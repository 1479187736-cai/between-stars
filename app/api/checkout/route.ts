import { NextResponse } from "next/server";
import { z } from "zod";
import { tokensMatch } from "@/lib/auth";
import { appUrl } from "@/lib/config";
import { createCheckout } from "@/lib/payments";
import { getOrder, updateOrder } from "@/lib/store";

const Body = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(16),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const order = getOrder(parsed.data.orderId);
  if (!order || !tokensMatch(order.accessToken, parsed.data.token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status === "ready") {
    return NextResponse.json({ url: `${appUrl()}/report/${order.accessToken}`, mode: order.paymentMode });
  }

  try {
    const checkout = await createCheckout(order);
    updateOrder(order.id, { paymentMode: checkout.mode, status: "pending" });
    return NextResponse.json(checkout);
  } catch {
    return NextResponse.json(
      { error: "Checkout is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }
}
