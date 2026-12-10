import { computeNatalChart, computeSynastry, topAspects } from "../lib/astrology.ts";
import { scoreDimensions } from "../lib/scoring.ts";
import { buildPreview, buildTemplateReport } from "../lib/interpretation.ts";
import type { BirthInput } from "../lib/types.ts";

const a: BirthInput = {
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
const b: BirthInput = {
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

const ca = computeNatalChart(a);
const cb = computeNatalChart(b);
console.log("A", ca.sunSign, ca.moonSign, ca.ascendant.sign, ca.placements.venus?.sign, ca.placements.mars?.sign);
console.log("B", cb.sunSign, cb.moonSign, cb.ascendant.sign, cb.placements.venus?.sign, cb.placements.mars?.sign);
const aspects = computeSynastry(ca, cb);
console.log("aspects", aspects.length);
console.log("top", topAspects(aspects, 5).map((x) => `${x.aLabel} ${x.aspectLabel} ${x.bLabel} orb ${x.orb} strength ${x.strength}`));
const scores = scoreDimensions(aspects);
console.log("scores", scores);
console.log("preview", buildPreview(ca, cb, topAspects(aspects, 5), scores));
const report = buildTemplateReport(ca, cb, topAspects(aspects, 5), scores);
console.log("theme", report.theme);
console.log("dimensions", report.dimensions.map((d) => `${d.label}: ${d.score}`));
console.log("actions", report.actions);
