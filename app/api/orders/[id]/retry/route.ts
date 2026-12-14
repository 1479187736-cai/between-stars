import { NextResponse } from "next/server";
import { z } from "zod";
import { tokensMatch } from "@/lib/auth";
import { appUrl } from "@/lib/config";
import { generateReport } from "@/lib/report";
import { getOrder, updateOrder } from "@/lib/store";

const Body = z.object({ token: z.string().min(16) });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const order = getOrder(id);
  if (!order || !tokensMatch(order.accessToken, parsed.data.token)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status === "ready" && order.report) {
    return NextResponse.json({
      status: "ready",
      reportUrl: `${appUrl()}/report/${order.accessToken}`,
      pdfUrl: `${appUrl()}/api/reports/${order.accessToken}/pdf`,
    });
  }

  // A report that has been `generating` for a few minutes means the process died
  // mid-write. Treat it as retryable instead of blocking the buyer forever.
  const stale = Date.now() - Date.parse(order.updatedAt) > 5 * 60_000;

  if (order.status === "generating" && !stale) {
    return NextResponse.json({ error: "This order is already being processed." }, { status: 409 });
  }

  if (!["failed", "paid", "generating"].includes(order.status)) {
    return NextResponse.json({ error: "This order is already being processed." }, { status: 409 });
  }

  updateOrder(order.id, { status: "paid", error: undefined });
  const result = await generateReport(order.id);

  return NextResponse.json({
    status: result?.status ?? "failed",
    reportUrl: result?.status === "ready" ? `${appUrl()}/report/${order.accessToken}` : null,
    pdfUrl: result?.status === "ready" ? `${appUrl()}/api/reports/${order.accessToken}/pdf` : null,
    error: result?.error ?? null,
  });
}
