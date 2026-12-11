import { NextResponse } from "next/server";
import { dbHealthy } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = dbHealthy();
  return NextResponse.json(
    {
      ok: db,
      db,
      uptime: Math.round(process.uptime()),
      time: new Date().toISOString(),
    },
    {
      status: db ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
