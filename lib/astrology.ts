import { Horoscope, Origin } from "circular-natal-horoscope-js";
import { DateTime } from "luxon";
import type {
  AspectKey,
  BirthInput,
  ChartUncertainty,
  NatalChart,
  PlanetKey,
  Placement,
  SynastryAspect,
  Tone,
  ZodiacKey,
} from "./types";

const PLANETS: PlanetKey[] = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];

const ASPECTS: { key: AspectKey; label: string; angle: number; orb: number; tone: Tone }[] = [
  { key: "conjunction", label: "Conjunction", angle: 0, orb: 8, tone: "intense" },
  { key: "opposition", label: "Opposition", angle: 180, orb: 8, tone: "intense" },
  { key: "trine", label: "Trine", angle: 120, orb: 8, tone: "harmony" },
  { key: "square", label: "Square", angle: 90, orb: 7, tone: "tension" },
  { key: "sextile", label: "Sextile", angle: 60, orb: 6, tone: "harmony" },
];

const BODY_WEIGHT: Record<PlanetKey, number> = {
  sun: 1.2,
  moon: 1.3,
  mercury: 1,
  venus: 1.2,
  mars: 1.2,
  jupiter: 0.75,
  saturn: 0.9,
  uranus: 0.4,
  neptune: 0.4,
  pluto: 0.55,
};

export const SIGN_META: Record<ZodiacKey, { element: "fire" | "earth" | "air" | "water"; modality: "cardinal" | "fixed" | "mutable"; symbol: string }> = {
  aries: { element: "fire", modality: "cardinal", symbol: "♈" },
  taurus: { element: "earth", modality: "fixed", symbol: "♉" },
  gemini: { element: "air", modality: "mutable", symbol: "♊" },
  cancer: { element: "water", modality: "cardinal", symbol: "♋" },
  leo: { element: "fire", modality: "fixed", symbol: "♌" },
  virgo: { element: "earth", modality: "mutable", symbol: "♍" },
  libra: { element: "air", modality: "cardinal", symbol: "♎" },
  scorpio: { element: "water", modality: "fixed", symbol: "♏" },
  sagittarius: { element: "fire", modality: "mutable", symbol: "♐" },
  capricorn: { element: "earth", modality: "cardinal", symbol: "♑" },
  aquarius: { element: "air", modality: "fixed", symbol: "♒" },
  pisces: { element: "water", modality: "mutable", symbol: "♓" },
};

// The chart library takes the local wall-clock time and converts it to UTC
// itself, using the time zone derived from the birth coordinates. Converting
// to UTC first would apply the offset twice and move the Moon and Ascendant.
function birthMomentLocal(input: BirthInput, time: string) {
  const local = DateTime.fromISO(`${input.date}T${time}`, {
    zone: input.timezone,
  });
  if (!local.isValid) {
    throw new Error(`Could not resolve that birth time in ${input.timezone || "UTC"}.`);
  }
  return local;
}

function toPlacement(item: any, key: Placement["key"]): Placement {
  const longitude = Number(item.ChartPosition?.Ecliptic?.DecimalDegrees ?? 0);
  return {
    key,
    label: item.label ?? key,
    sign: item.Sign?.label ?? "Unknown",
    signKey: (item.Sign?.key ?? "aries") as ZodiacKey,
    degree: Math.round((longitude % 30) * 10) / 10,
    longitude,
    retrograde: Boolean(item.isRetrograde),
    house: item.House?.id,
  };
}

function computeNatalChartAt(input: BirthInput, time: string): NatalChart {
  const local = birthMomentLocal(input, time);

  const origin = new Origin({
    year: local.year,
    month: local.month - 1,
    date: local.day,
    hour: local.hour,
    minute: local.minute,
    latitude: input.latitude,
    longitude: input.longitude,
  });

  const horoscope = new Horoscope({
    origin,
    houseSystem: "placidus",
    zodiac: "tropical",
    aspectPoints: ["bodies"],
    aspectWithPoints: ["bodies"],
    aspectTypes: ["major"],
    customOrbs: {},
    language: "en",
  });

  const placements: Record<string, Placement> = {};
  for (const key of PLANETS) {
    const body = horoscope.CelestialBodies?.[key];
    if (body) placements[key] = toPlacement(body, key);
  }

  const ascendant = toPlacement(horoscope.Ascendant, "ascendant");
  const midheaven = toPlacement(horoscope.Midheaven, "midheaven");

  return {
    input,
    placements,
    ascendant,
    midheaven,
    timeKnown: input.timeKnown,
    sunSign: placements.sun?.sign ?? "Unknown",
    moonSign: placements.moon?.sign ?? "Unknown",
    chartStyle: "tropical-placidus",
  };
}

export function computeNatalChart(input: BirthInput): NatalChart {
  // With no birth time, noon is the least-wrong single moment. The report
  // explicitly treats the result as approximate.
  const noon = computeNatalChartAt(input, input.timeKnown ? input.time : "12:00");
  if (input.timeKnown) return noon;

  // Check the full local day so the reading can distinguish stable placements
  // from ones that only exist for part of the day. This is what keeps an
  // unknown time from being presented as an exact Moon position.
  const start = computeNatalChartAt(input, "00:00");
  const end = computeNatalChartAt(input, "23:59");

  const signRange: ChartUncertainty["signRange"] = {};
  const unstablePlanets: PlanetKey[] = [];
  for (const key of PLANETS) {
    const from = start.placements[key]?.sign;
    const to = end.placements[key]?.sign;
    if (from && to && from !== to) {
      signRange[key] = [from, to];
      unstablePlanets.push(key);
    }
  }

  return {
    ...noon,
    uncertainty: {
      signRange,
      unstablePlanets,
      moonSigns: Array.from(new Set([start.moonSign, noon.moonSign, end.moonSign])),
    },
  };
}

export function signLabel(chart: NatalChart, key: PlanetKey | "ascendant" | "midheaven") {
  if (key === "ascendant" || key === "midheaven") {
    return chart.timeKnown ? chart[key].sign : "Time unknown";
  }
  const range = chart.uncertainty?.signRange[key];
  return range ? `${range[0]}–${range[1]}` : chart.placements[key]?.sign ?? "Unknown";
}

function computeSynastryRaw(a: NatalChart, b: NatalChart): SynastryAspect[] {
  const results: SynastryAspect[] = [];

  for (const aKey of PLANETS) {
    const aBody = a.placements[aKey];
    if (!aBody) continue;

    for (const bKey of PLANETS) {
      const bBody = b.placements[bKey];
      if (!bBody) continue;

      const raw = Math.abs(aBody.longitude - bBody.longitude) % 360;
      const separation = raw > 180 ? 360 - raw : raw;

      let best: { def: (typeof ASPECTS)[number]; orb: number } | null = null;
      for (const def of ASPECTS) {
        const orb = Math.abs(separation - def.angle);
        if (orb <= def.orb && (!best || orb < best.orb)) best = { def, orb };
      }

      if (!best) continue;
      const orbFactor = 1 - best.orb / best.def.orb;
      const strength =
        Math.round(BODY_WEIGHT[aKey] * BODY_WEIGHT[bKey] * (0.55 + orbFactor) * 100) / 100;

      results.push({
        aKey,
        aLabel: aBody.label,
        bKey,
        bLabel: bBody.label,
        aspectKey: best.def.key,
        aspectLabel: best.def.label,
        angle: best.def.angle,
        separation: Math.round(separation * 10) / 10,
        orbLimit: best.def.orb,
        orb: Math.round(best.orb * 10) / 10,
        tone: best.def.tone,
        strength,
      });
    }
  }

  return results.sort((x, y) => y.strength - x.strength);
}

function aspectKeyOf(aspect: SynastryAspect) {
  return `${aspect.aKey}-${aspect.bKey}-${aspect.aspectKey}`;
}

function chartVariants(chart: NatalChart) {
  if (chart.timeKnown) return [chart];
  return [computeNatalChartAt(chart.input, "00:00"), computeNatalChartAt(chart.input, "23:59")];
}

export function computeSynastry(a: NatalChart, b: NatalChart): SynastryAspect[] {
  const aspects = computeSynastryRaw(a, b);
  if (a.timeKnown && b.timeKnown) {
    return aspects.map((aspect) => ({ ...aspect, stability: 1 }));
  }

  // An unknown time can move a fast planet in or out of an aspect during the
  // day. Keep the aspect but mark it as approximate if it is not present at
  // every corner of the unknown-time window.
  const variantsA = chartVariants(a);
  const variantsB = chartVariants(b);
  const keySets: Set<string>[] = [];
  for (const variantA of variantsA) {
    for (const variantB of variantsB) {
      keySets.push(new Set(computeSynastryRaw(variantA, variantB).map(aspectKeyOf)));
    }
  }

  return aspects.map((aspect) => ({
    ...aspect,
    stability: keySets.every((keys) => keys.has(aspectKeyOf(aspect))) ? 1 : 0.5,
  }));
}

export function topAspects(aspects: SynastryAspect[], limit = 3): SynastryAspect[] {
  const personal = aspects.filter(
    (a) =>
      ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"].includes(a.aKey) &&
      ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"].includes(a.bKey),
  );
  const pool = personal.length >= limit ? personal : aspects;

  const effective = (aspect: SynastryAspect) => aspect.strength * (aspect.stability ?? 1);
  const stable = pool.filter((aspect) => (aspect.stability ?? 1) >= 1);
  // Never let an approximate contact displace a stable one unless there are not
  // enough stable contacts to fill the report.
  const source = [...(stable.length >= limit ? stable : pool)].sort(
    (x, y) => effective(y) - effective(x),
  );

  const chosen: SynastryAspect[] = [];
  const used = new Set<string>();
  const keyOf = (a: SynastryAspect) => `${a.aKey}-${a.bKey}-${a.aspectKey}`;

  const take = (tone: Tone) => {
    const item = source.find((a) => a.tone === tone && !used.has(keyOf(a)));
    if (item) {
      chosen.push(item);
      used.add(keyOf(item));
    }
  };

  take("harmony");
  take("tension");
  take("intense");

  for (const item of source) {
    if (chosen.length >= limit) break;
    if (!used.has(keyOf(item))) {
      chosen.push(item);
      used.add(keyOf(item));
    }
  }

  return chosen.slice(0, limit);
}

export function elementOf(placement: Placement) {
  return SIGN_META[placement.signKey]?.element ?? "air";
}

export function modalityOf(placement: Placement) {
  return SIGN_META[placement.signKey]?.modality ?? "cardinal";
}

export { ASPECTS, PLANETS };
