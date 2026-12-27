import assert from "node:assert/strict";
import { chartReading, signType, typeList } from "../lib/connection.ts";
import { personalize } from "../lib/personalize.ts";
import { sceneKeys, scenes, sceneForTopic } from "../lib/scenes.ts";
import { zodiacPairs } from "../lib/zodiac.ts";
import { publicLanding } from "../lib/traffic.ts";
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

// Unknown birth time: both charts should expose a day range, and aspects that
// only exist for part of the day must be marked as approximate.
const unknownA = computeNatalChart({ ...a, time: "12:00", timeKnown: false });
const unknownB = computeNatalChart({ ...b, time: "12:00", timeKnown: false });
const unknownAspects = computeSynastry(unknownA, unknownB);
const unknownTop = topAspects(unknownAspects, 3);
const stability = new Set(unknownAspects.map((item) => item.stability));

console.log("unknown A moon", unknownA.moonSign, unknownA.uncertainty);
console.log("unknown B moon", unknownB.moonSign, unknownB.uncertainty);
console.log("unknown aspects", unknownAspects.length, "stability values", [...stability]);
console.log("unknown top", unknownTop.map((x) => `${x.aLabel} ${x.aspectLabel} ${x.bLabel} stability ${x.stability}`));

const unknownScores = scoreDimensions(unknownAspects);
const unknownReport = buildTemplateReport(unknownA, unknownB, unknownTop, unknownScores);
console.log("unknown moon labels", unknownReport.people.a.moon, unknownReport.people.b.moon);
console.log("unknown scores", unknownScores);

if (!unknownA.uncertainty || !unknownB.uncertainty) {
  throw new Error("Unknown birth time must produce a day-range uncertainty record.");
}
if (unknownA.uncertainty.unstablePlanets.length === 0) {
  throw new Error("Expected the Moon to change sign across this test day.");
}
if ([...stability].some((value) => value !== 1 && value !== 0.5)) {
  throw new Error("Aspect stability must be 1 or 0.5.");
}
if (!unknownAspects.some((item) => item.stability === 0.5)) {
  throw new Error("Expected at least one approximate aspect for an unknown time.");
}
if (unknownTop.some((item) => item.stability !== 1)) {
  throw new Error("Top aspects should prefer stable contacts when enough exist.");
}
if (!unknownReport.people.a.moon.includes("–")) {
  throw new Error("Unknown-time report should show the Moon as a sign range.");
}
console.log("unknown-time assertions passed");

assert.equal(zodiacPairs.length, 78);
const found = new Set<string>();
for (const { first, second } of zodiacPairs) {
  const type = signType(first, second);
  assert.equal(type, signType(second, first));
  found.add(type.slug);
}
assert.equal(found.size, 12);
assert.deepEqual(found, new Set(typeList.map(t => t.slug)));
assert.equal(new Set(typeList.map(t => t.mark)).size, 12);
const example = chartReading(scores);
assert.equal(example.profile.slug, "magnetic-chaos");
assert.deepEqual(example.points.map(p => [p.key, p.score]), [["attraction", 94], ["conflict", 47]]);
const close = { ...scores, attraction: 81, communication: 80, intimacy: 79, emotional: 75, longTerm: 73, conflict: 70 };
assert.equal(chartReading(close).contrast, false);
assert.deepEqual(chartReading(close).points.map(p => p.key), ["attraction", "communication"]);
assert.equal(chartReading({ ...close, conflict: 69 }).contrast, true);
assert.equal(chartReading({ ...close, attraction: 58, communication: 55, intimacy: 52, emotional: 49, longTerm: 45, conflict: 36 }).profile.slug, "parallel-worlds");
const original = structuredClone(report);
for (const key of sceneKeys) {
  const result = personalize(report, key);
  assert.equal(result.scene, key);
  assert.equal(result.dimensions[0].key, scenes[key].focus);
  assert.equal(result.dimensions.length, 6);
  assert.deepEqual(result.scores, scores);
  for (const item of result.dimensions) assert.equal(item.score, scores[item.key]);
  assert.equal(new Set(result.actions).size, 3);
  if (key !== "curious") assert.deepEqual(result.actions, scenes[key].actions);
  assert.equal(publicLanding(`/questions/${key}`), `/questions/${key}`);
}
assert.deepEqual(report, original);
assert.equal(sceneForTopic("memories"), "ex");
assert.equal(sceneForTopic("conflict"), "again");
assert.equal(publicLanding("/report/private"), "/report/*");
assert.equal(publicLanding("/questions/private"), "其他页面");
console.log("relationship assertions passed: 78 pairs, 12 types, 6 scenes, contrast threshold and landing privacy");
