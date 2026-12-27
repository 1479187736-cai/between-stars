import { typeList } from "@/lib/connection";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { recordDailyVisit, recordEvent } from "@/lib/store";
import { entryMetadata, TRAFFIC_STEPS } from "@/lib/traffic";
import { visitorCountry } from "@/lib/visitor-country";

const OTHER_EVENTS = new Set(["landing_view", "pdf_download", "share_card", "chart_share", "card_download", "card_native", ...typeList.map(type => `type_${type.slug}`)]);

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const agent = request.headers.get("user-agent") ?? "";
    if (/\bbot\b|[a-z]bot\b|crawler|spider|facebookexternalhit/i.test(agent) || await isAdmin()) {
      return new NextResponse(null, { status: 204 });
    }
    const body = await request.json() as { event?: string; visitor?: string; entry?: unknown };
    if (typeof body.event !== "string") return new NextResponse(null, { status: 204 });
    const step = Object.hasOwn(TRAFFIC_STEPS, body.event)
      ? TRAFFIC_STEPS[body.event as keyof typeof TRAFFIC_STEPS]
      : 0;
    const knownEvent = step > 0 || OTHER_EVENTS.has(body.event);
    if (
      (knownEvent || body.event === "daily_visit") &&
      typeof body.visitor === "string" &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(body.visitor)
    ) {
      const entry = entryMetadata(body.entry, agent);
      const country = await visitorCountry(request.headers).catch(() => null);
      recordDailyVisit(body.visitor, entry, country, step);
    }
    if (knownEvent) recordEvent(body.event);
  } catch {
    // Ignore malformed beacons and preserve the visitor's flow.
  }
  return new NextResponse(null, { status: 204 });
}
