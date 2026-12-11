import { NextResponse } from "next/server";
import { z } from "zod";
import { tokensMatch } from "@/lib/auth";
import { appUrl, PRODUCT } from "@/lib/config";
import { generateReport } from "@/lib/report";
import { getOrder, recordEvent, updateOrder } from "@/lib/store";

const Body = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(16),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const order = getOrder(parsed.data.orderId);
  if (!order || !tokensMatch(order.accessToken, parsed.data.token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const demoAllowed =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_CHECKOUT === "1";
  if (!demoAllowed) {
    return NextResponse.json({ error: "Demo checkout is disabled for live payments." }, { status: 403 });
  }

  if (order.status === "ready" && order.report) {
    return NextResponse.json({
      status: "ready",
      reportUrl: `${appUrl()}/report/${order.accessToken}`,
      pdfUrl: `${appUrl()}/api/reports/${order.accessToken}/pdf`,
    });
  }

  if (order.status === "refunded" || order.status === "disputed") {
    return NextResponse.json({ error: "This order can no longer be completed." }, { status: 409 });
  }

  updateOrder(order.id, {
    status: "paid",
    paymentMode: "demo",
    error: undefined,
  });
  recordEvent("payment_paid");

  const result = await generateReport(order.id);

  return NextResponse.json({
    status: result?.status ?? "failed",
    reportUrl: result?.status === "ready" ? `${appUrl()}/report/${order.accessToken}` : null,
    pdfUrl: result?.status === "ready" ? `${appUrl()}/api/reports/${order.accessToken}/pdf` : null,
    priceLabel: PRODUCT.priceLabel,
    error: result?.error,
  });
}
