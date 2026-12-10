import { after, NextResponse } from "next/server";
import { PRODUCT } from "@/lib/config";
import { verifyLemonSignature } from "@/lib/payments";
import { generateReport } from "@/lib/report";
import { getOrder, recordEvent, updateOrder } from "@/lib/store";

export async function POST(request: Request) {
  if (!process.env.LEMON_SQUEEZY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get("x-signature");
  if (!verifyLemonSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let payload: {
    meta?: { event_name?: string; custom_data?: { order_id?: string } };
    data?: { attributes?: { status?: string; total?: number; currency?: string } };
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const event = payload.meta?.event_name;
  const orderId = payload.meta?.custom_data?.order_id;

  if (event !== "order_created" || !orderId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const attributes = payload.data?.attributes;
  if (attributes?.status && attributes.status !== "paid") {
    return NextResponse.json({ received: true, ignored: true, reason: "not_paid" });
  }
  if (attributes?.total != null && Number(attributes.total) !== PRODUCT.priceCents) {
    return NextResponse.json({ received: true, ignored: true, reason: "amount_mismatch" });
  }
  if (attributes?.currency && String(attributes.currency).toUpperCase() !== PRODUCT.currency) {
    return NextResponse.json({ received: true, ignored: true, reason: "currency_mismatch" });
  }

  const order = getOrder(orderId);
  if (!order) {
    return NextResponse.json({ received: true, ignored: true });
  }

  if (order.status === "ready" || order.status === "generating") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  updateOrder(order.id, {
    status: "paid",
    paymentMode: "lemon_squeezy",
    error: undefined,
  });
  recordEvent("payment_paid");

  after(async () => {
    await generateReport(order.id);
  });

  return NextResponse.json({ received: true });
}
