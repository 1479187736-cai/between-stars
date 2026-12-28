import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { computeNatalChart, computeSynastry, topAspects } from "@/lib/astrology";
import { activePaymentMode, CONSENT_VERSION, PRODUCT } from "@/lib/config";
import { birthdayType } from "@/lib/connection";
import { buildPreview } from "@/lib/interpretation";
import { CreateOrderSchema } from "@/lib/schemas";
import { scoreDimensions } from "@/lib/scoring";
import { createOrder } from "@/lib/store";
import type { BirthInput, Order } from "@/lib/types";

const hits = new Map<string, { count: number; reset: number }>();

function limited(key: string) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 12;
}

function normalize(input: BirthInput): BirthInput {
  return {
    ...input,
    name: input.name.trim(),
    city: input.city.trim(),
    country: input.country.trim(),
    time: input.timeKnown ? input.time : "12:00",
  };
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (limited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the birth details and try again.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const personA = normalize(parsed.data.personA);
  const personB = normalize(parsed.data.personB);

  try {
    const chartA = computeNatalChart(personA);
    const chartB = computeNatalChart(personB);
    const allAspects = computeSynastry(chartA, chartB);
    if (!allAspects.length) {
      return NextResponse.json(
        { error: "We could not find a usable set of aspects for those dates. Please try again." },
        { status: 422 },
      );
    }

    const scores = scoreDimensions(allAspects);
    if ((scores.unmatched?.length ?? 0) > 4) {
      return NextResponse.json({ error: "These charts have too few matching angles to compare two themes. You can still use the free birthday reading." }, { status: 422 });
    }
    const preview = buildPreview(chartA, chartB, topAspects(allAspects, 6), scores);

    preview.theme = birthdayType(personA.date, personB.date).name;

    const now = new Date().toISOString();
    const order: Order = {
      id: crypto.randomUUID(),
      accessToken: crypto.randomBytes(24).toString("base64url"),
      status: "preview",
      birthPermission: { at: now, version: CONSENT_VERSION },
      topic: parsed.data.topic,
      scene: parsed.data.scene,
      paymentMode: activePaymentMode(),
      personA,
      personB,
      preview,
      chartA,
      chartB,
      scores,
      topAspects: topAspects(allAspects, 3),
      createdAt: now,
      updatedAt: now,
    };

    createOrder(order);

    return NextResponse.json({
      orderId: order.id,
      accessToken: order.accessToken,
      preview: order.preview,
      priceLabel: PRODUCT.priceLabel,
    });
  } catch {
    return NextResponse.json(
      { error: "We could not calculate a chart from those details. Check the city and date." },
      { status: 422 },
    );
  }
}
