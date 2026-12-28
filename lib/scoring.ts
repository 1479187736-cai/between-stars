import type { AspectKey, DimensionKey, Scores, SynastryAspect } from "./types";

export const SCORE_BASELINE = 62;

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

export const DIMENSION_WEIGHT: Record<DimensionKey, number> = {
  emotional: 0.2,
  communication: 0.18,
  attraction: 0.18,
  intimacy: 0.16,
  conflict: 0.14,
  longTerm: 0.14,
};

export function band(score: number): "high" | "mid" | "low" {
  if (score >= 75) return "high";
  if (score >= 60) return "mid";
  return "low";
}

function pairMatches(rule: Rule, aspect: SynastryAspect) {
  const [x, y] = rule;
  return (
    (aspect.aKey === x && aspect.bKey === y) ||
    (aspect.aKey === y && aspect.bKey === x)
  );
}

export function explainScore(dimension: DimensionKey, aspects: SynastryAspect[]) {
  const contributions = [];
  let total = 0;
  for (const rule of RULES[dimension]) {
    for (const aspect of aspects) {
      if (!pairMatches(rule, aspect)) continue;
      const value = ASPECT_VALUE[aspect.aspectKey][dimension];
      const weight = rule[2];
      const impact = value * weight * aspect.strength * (aspect.stability ?? 1);
      total += impact;
      contributions.push({ aspect, value, weight, points: impact * 5 });
    }
  }
  const raw = SCORE_BASELINE + total * 5;
  const score = Math.max(35, Math.min(95, Math.round(raw)));
  contributions.sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  return { score, raw, contributions };
}

// Use the same included weights in the report and the calculation. Older orders
// have no unmatched list and retain their original six-theme average.
export function overallBasis(scores: Scores) {
  const keys = Object.keys(DIMENSION_WEIGHT) as DimensionKey[];
  const included = keys.filter(key => !scores.unmatched?.includes(key));
  let total = 0;
  let divisor = 0;
  for (const key of included) {
    const weight = Math.round(DIMENSION_WEIGHT[key] * 100);
    total += scores[key] * weight;
    divisor += weight;
  }
  return { total, divisor, included };
}

export function scoreDimensions(aspects: SynastryAspect[]): Scores {
  const scores = {} as Scores;
  const unmatched: DimensionKey[] = [];
  const keys = Object.keys(DIMENSION_WEIGHT) as DimensionKey[];
  for (const key of keys) {
    const result = explainScore(key, aspects);
    scores[key] = result.score;
    if (!result.contributions.length) unmatched.push(key);
  }
  if (unmatched.length) scores.unmatched = unmatched;
  const { total, divisor } = overallBasis(scores);
  scores.overall = divisor ? Math.round(total / divisor) : 0;
  return scores;
}
