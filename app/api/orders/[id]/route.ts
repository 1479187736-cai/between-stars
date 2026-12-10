import { NextResponse } from "next/server";
import { tokensMatch } from "@/lib/auth";
import { appUrl } from "@/lib/config";
import { getOrder } from "@/lib/store";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const token = new URL(request.url).searchParams.get("token");
  const order = getOrder(id);

  if (!order || !tokensMatch(order.accessToken, token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const ready = order.status === "ready" && Boolean(order.report);
  return NextResponse.json({
    status: order.status,
    paymentMode: order.paymentMode,
    preview: order.preview,
    scores: order.scores,
    error: order.error ?? null,
    reportUrl: ready ? `${appUrl()}/report/${order.accessToken}` : null,
    pdfUrl: ready ? `${appUrl()}/api/reports/${order.accessToken}/pdf` : null,
    shareUrl: ready ? `${appUrl()}/api/reports/${order.accessToken}/share` : null,
  });
}
