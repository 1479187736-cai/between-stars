import { NextResponse } from "next/server";
import { recordDailyVisit, recordEvent } from "@/lib/store";

const ALLOWED = new Set([
  "landing_view",
  "create_view",
  "form_start",
  "preview_view",
  "checkout_click",
  "payment_paid",
  "report_view",
  "pdf_download",
  "share_card",
]);

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { event?: string; visitor?: string };
    if (body.event === "daily_visit") {
      if (typeof body.visitor === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(body.visitor)) {
        recordDailyVisit(body.visitor);
      }
    } else if (body.event && ALLOWED.has(body.event)) {
      recordEvent(body.event);
    }
  } catch {
    // Ignore malformed beacons.
  }
  return new NextResponse(null, { status: 204 });
}
