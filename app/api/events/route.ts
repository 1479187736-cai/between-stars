import { NextResponse } from "next/server";
import { recordEvent } from "@/lib/store";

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
    const body = (await request.json()) as { event?: string };
    if (body.event && ALLOWED.has(body.event)) recordEvent(body.event);
  } catch {
    // Ignore malformed beacons.
  }
  return new NextResponse(null, { status: 204 });
}
