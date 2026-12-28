import { computeNatalChart, computeSynastry, topAspects } from "./astrology";
import { buildTemplateReport } from "./interpretation";
import { personalize } from "./personalize";
import { scoreDimensions } from "./scoring";
import type { BirthInput } from "./types";

const maya: BirthInput = {
  name: "Maya",
  date: "1994-06-12",
  time: "08:20",
  timeKnown: true,
  city: "Brooklyn",
  country: "United States",
  latitude: 40.6782,
  longitude: -73.9442,
  timezone: "America/New_York",
};

const theo: BirthInput = {
  name: "Theo",
  date: "1992-11-03",
  time: "22:10",
  timeKnown: true,
  city: "Portland",
  country: "United States",
  latitude: 45.5152,
  longitude: -122.6784,
  timezone: "America/Los_Angeles",
};

let cached: ReturnType<typeof build> | null = null;

function build() {
  const chartA = computeNatalChart(maya);
  const chartB = computeNatalChart(theo);
  const allAspects = computeSynastry(chartA, chartB);
  const aspects = topAspects(allAspects, 3);
  const scores = scoreDimensions(allAspects);
  const report = personalize(buildTemplateReport(chartA, chartB, aspects, scores), "curious", maya.date, theo.date);
  return { chartA, chartB, aspects, scores, report };
}

export function getSample() {
  if (!cached) cached = build();
  return cached;
}
