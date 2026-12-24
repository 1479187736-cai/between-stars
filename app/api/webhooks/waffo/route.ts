import { after, NextResponse } from "next/server";
import { PRODUCT, waffoConfigured } from "@/lib/config";
import { generateReport } from "@/lib/report";
import { claimWebhookEvent, getOrder, recordEvent, updateOrder } from "@/lib/store";
import { verifyWaffoWebhook, waffoEnvironment } from "@/lib/waffo";

export async function POST(request: Request) {
  if (!waffoConfigured()) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get("x-waffo-signature");

  let event: ReturnType<typeof verifyWaffoWebhook>;
  try {
    event = verifyWaffoWebhook(raw, signature);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  // Ignore events from another store or from test mode on a live deployment.
  if (process.env.WAFFO_STORE_ID && event.storeId !== process.env.WAFFO_STORE_ID) {
    return NextResponse.json({ received: true, ignored: true, reason: "store_mismatch" });
  }
  if (event.mode !== waffoEnvironment()) {
    return NextResponse.json({ received: true, ignored: true, reason: "wrong_mode" });
  }

  // Deliveries repeat; process each eventType + eventId only once.
  if (!claimWebhookEvent(event.eventType, event.eventId)) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const data = event.data;
  const orderId = data?.orderMetadata?.orderId || data?.orderMerchantExternalId;

  if (event.eventType === "chargeback.filed" || event.eventType === "chargeback.updated") {
    if (!orderId) return NextResponse.json({ received: true, ignored: true });
    const order = getOrder(orderId);
    if (!order || !["paid", "generating", "ready", "disputed"].includes(order.status)) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (event.eventType === "chargeback.filed") {
      updateOrder(order.id, { status: "disputed" });
      recordEvent("payment_disputed");
      return NextResponse.json({ received: true });
    }

    const status = (data?.chargeback?.status ?? "").toUpperCase();
    if (/WON|REVERS|CANCEL|WITHDRAW/.test(status)) {
      // Restore access only if the report still exists; otherwise let the poller regenerate it.
      updateOrder(order.id, { status: order.report ? "ready" : "paid" });
      recordEvent("payment_dispute_won");
    } else if (/LOST|ACCEPT|REFUND/.test(status)) {
      updateOrder(order.id, { status: "refunded" });
      recordEvent("payment_dispute_lost");
    }
    return NextResponse.json({ received: true });
  }

  if (event.eventType === "refund.succeeded") {
    if (orderId) {
      const refunded = getOrder(orderId);
      if (refunded) updateOrder(refunded.id, { status: "refunded" });
    }
    return NextResponse.json({ received: true });
  }

  if (event.eventType !== "order.completed" || !orderId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  if (data.currency && data.currency.toUpperCase() !== PRODUCT.currency) {
    return NextResponse.json({ received: true, ignored: true, reason: "currency_mismatch" });
  }

  // Earlier sessions did not attach the offer price. Their signed callbacks still use $9.90.
  const offerCents = Number(data.orderMetadata?.priceCents ?? PRODUCT.previousPriceCents);
  const charged = Number(data.chargedAmount ?? data.listPrice?.total ?? data.amount);
  if (!Number.isSafeInteger(offerCents) || offerCents <= 0 || !Number.isFinite(charged) || charged < offerCents / 100) {
    return NextResponse.json({ received: true, ignored: true, reason: "amount_too_low" });
  }

  const order = getOrder(orderId);
  if (!order) {
    return NextResponse.json({ received: true, ignored: true });
  }

  // Event delivery can arrive out of order; a refund or dispute always wins.
  if (order.status === "refunded" || order.status === "disputed") {
    return NextResponse.json({ received: true, ignored: true, reason: "revoked" });
  }

  if (["paid", "generating", "ready", "failed"].includes(order.status)) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  updateOrder(order.id, {
    status: "paid",
    paymentMode: "waffo",
    error: undefined,
  });
  recordEvent("payment_paid");

  after(async () => {
    await generateReport(order.id);
  });

  return NextResponse.json({ received: true });
}
