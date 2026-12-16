import { after, NextResponse } from "next/server";
import { tokensMatch } from "@/lib/auth";
import { appUrl } from "@/lib/config";
import { generateReport } from "@/lib/report";
import { getOrder } from "@/lib/store";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const token = new URL(request.url).searchParams.get("token");
  const order = getOrder(id);

  if (!order || !tokensMatch(order.accessToken, token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Self-heal: if a paid or generating order was left behind by a restart
  // between the webhook and report generation, restart generation while the
  // client polls. Five minutes is well past any normal generation.
  const stale = Date.now() - Date.parse(order.updatedAt) > 5 * 60_000;
  const abandoned =
    (order.status === "paid" && Date.now() - Date.parse(order.updatedAt) > 15_000) ||
    (order.status === "generating" && stale);
  if (abandoned) {
    after(async () => {
      await generateReport(order.id);
    });
  }

  const ready = order.status === "ready" && Boolean(order.report);
  // The paid report title is shown only once the authenticated order is ready.
  return NextResponse.json({
    status: order.status,
    stalled: (order.status === "paid" || order.status === "generating") && stale,
    error: order.error ?? null,
    reportUrl: ready ? `${appUrl()}/report/${order.accessToken}` : null,
    pdfUrl: ready ? `${appUrl()}/api/reports/${order.accessToken}/pdf` : null,
    theme: ready ? order.report?.theme.title : undefined,
    shareUrl: ready ? `${appUrl()}/api/reports/${order.accessToken}/share` : null,
    storyUrl: ready ? `${appUrl()}/api/reports/${order.accessToken}/share?format=story` : null,
  });
}
