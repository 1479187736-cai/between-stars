import type { AspectKey, DimensionKey, Scores, SynastryAspect } from "./types";

const ASPECT_VALUE: Record<AspectKey, Record<DimensionKey, number>> = {
  conjunction: { emotional: 0.5, communication: 0.3, attraction: 0.6, intimacy: 0.8, conflict: -0.2, longTerm: 0.3 },
  opposition: { emotional: -0.2, communication: -0.2, attraction: 0.9, intimacy: 0.3, conflict: -0.6, longTerm: -0.3 },
  trine: { emotional: 1, communication: 1, attraction: 0.5, intimacy: 0.6, conflict: 0.4, longTerm: 0.8 },
  sextile: { emotional: 0.7, communication: 0.8, attraction: 0.4, intimacy: 0.5, conflict: 0.3, longTerm: 0.6 },
  square: { emotional: -0.6, communication: -0.7, attraction: 0.2, intimacy: -0.2, conflict: -1, longTerm: -0.4 },
};

type Rule = [string, string, number];

const RULES: Record<DimensionKey, Rule[]> = {
  emotional: [
    ["moon", "moon", 2],
    ["moon", "sun", 1.6],
    ["moon", "venus", 1],
    ["moon", "saturn", 0.8],
    ["moon", "neptune", 0.4],
    ["sun", "sun", 0.6],
  ],
  communication: [
    ["mercury", "mercury", 2],
    ["mercury", "moon", 1.1],
    ["mercury", "sun", 1],
    ["mercury", "jupiter", 0.7],
    ["mercury", "saturn", 0.6],
  ],
  attraction: [
    ["venus", "mars", 2],
    ["venus", "venus", 1.2],
    ["mars", "mars", 1.1],
    ["sun", "venus", 1.2],
    ["sun", "mars", 1],
    ["moon", "mars", 0.8],
  ],
  intimacy: [
    ["venus", "moon", 1.4],
    ["venus", "pluto", 1.1],
    ["mars", "moon", 1.2],
    ["venus", "saturn", 0.7],
    ["mars", "pluto", 0.7],
    ["venus", "mars", 0.8],
  ],
  conflict: [
    ["mars", "mars", 1.8],
    ["mars", "saturn", 1.5],
    ["sun", "mars", 1.2],
    ["moon", "mars", 1],
    ["mercury", "mars", 0.9],
    ["sun", "saturn", 1],
  ],
  longTerm: [
    ["sun", "saturn", 1.5],
    ["moon", "saturn", 1.2],
    ["jupiter", "saturn", 1],
    ["sun", "sun", 1],
    ["moon", "moon", 0.9],
    ["venus", "saturn", 0.9],
    ["jupiter", "jupiter", 0.7],
  ],
};

const DIMENSION_WEIGHT: Record<DimensionKey, number> = {
  emotional: 0.2,
  communication: 0.18,
  attraction: 0.18,
  intimacy: 0.16,
  conflict: 0.14,
  longTerm: 0.14,
};

function pairMatches(rule: Rule, aspect: SynastryAspect) {
  const [x, y] = rule;
  return (
    (aspect.aKey === x && aspect.bKey === y) ||
    (aspect.aKey === y && aspect.bKey === x)
  );
}

export function scoreDimensions(aspects: SynastryAspect[]): Scores {
  const scores = {} as Record<DimensionKey, number>;

  for (const dimension of Object.keys(RULES) as DimensionKey[]) {
    let total = 0;
    for (const rule of RULES[dimension]) {
      for (const aspect of aspects) {
        if (!pairMatches(rule, aspect)) continue;
        const value = ASPECT_VALUE[aspect.aspectKey][dimension];
        // When a birth time is unknown, an aspect that only exists for part of
        // the day contributes half weight instead of being treated as exact.
        total += value * rule[2] * aspect.strength * (aspect.stability ?? 1);
      }
    }
    scores[dimension] = Math.max(35, Math.min(95, Math.round(62 + total * 5)));
  }

  const overall = Math.round(
    (Object.keys(DIMENSION_WEIGHT) as DimensionKey[]).reduce(
      (sum, key) => sum + scores[key] * DIMENSION_WEIGHT[key],
      0,
    ),
  );

  return { ...scores, overall };
}
