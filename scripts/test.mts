import { portrait, questions } from "../lib/love-quiz.ts";
import assert from "node:assert/strict";
import { birthdayISO, displayBirthday, usesDayFirst } from "../lib/birth-date.ts";
import { readingCopy } from "../lib/reading-copy.ts";
import { CreateOrderSchema } from "../lib/schemas.ts";
import { birthdayType, chartReading, signType, typeList } from "../lib/connection.ts";
import { personalize } from "../lib/personalize.ts";
import { sceneKeys, scenes, sceneForTopic } from "../lib/scenes.ts";
import { zodiacPairs } from "../lib/zodiac.ts";
import { publicLanding } from "../lib/traffic.ts";
import { personalReading } from "../lib/portrait.ts";
import { computeNatalChart, computeSynastry, topAspects } from "../lib/astrology.ts";
import { overallBasis, scoreDimensions } from "../lib/scoring.ts";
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
assert.equal(birthdayType(a.date, b.date).slug, "almost-lovers");
assert.deepEqual(example.points.map(p => [p.key, p.score]), [["attraction", 94], ["conflict", 47]]);
assert.deepEqual(scores.unmatched, ["emotional"]);
assert.equal(scores.emotional, 62);
const legacy = overallBasis({ ...scores, unmatched: undefined, overall: 72 });
assert.equal(legacy.divisor, 100);
assert.equal(Math.round(legacy.total / legacy.divisor), 72);
assert.equal(scores.overall, 75);
assert.equal(scores.overall, Math.round((scores.communication * 18 + scores.attraction * 18 + scores.intimacy * 16 + scores.conflict * 14 + scores.longTerm * 14) / 80));
for (const reading of [report, unknownReport]) {
  for (const dimension of reading.dimensions) {
    assert.ok(dimension.contributions);
    const sum = dimension.contributions.reduce((value, item) => value + item.points, 62);
    assert.equal(dimension.score, Math.min(95, Math.max(35, Math.round(sum))));
  }
}
const approximate = unknownReport.dimensions.flatMap(d => d.contributions ?? []).filter(item => item.aspect.stability === 0.5);
assert.ok(approximate.length > 0);
for (const item of approximate) {
  assert.equal(item.points, item.value * item.weight * item.aspect.strength * 0.5 * 5);
}
const close = { ...scores, unmatched: [], attraction: 81, communication: 80, intimacy: 79, emotional: 75, longTerm: 73, conflict: 70 };
const withoutBaseline = chartReading({ ...close, emotional: 62, unmatched: ["emotional"] });
assert.equal(withoutBaseline.contrast, false);
assert.equal(chartReading(close).contrast, false);
assert.deepEqual(chartReading(close).points.map(p => p.key), ["attraction", "communication"]);
assert.equal(chartReading({ ...close, conflict: 69 }).contrast, true);
assert.equal(usesDayFirst("en-GB"), true);
assert.equal(usesDayFirst("en-US"), false);
for (const dayFirst of [true, false]) {
  const date = displayBirthday("1994-04-25", dayFirst);
  assert.equal(date, dayFirst ? "25/04/1994" : "04/25/1994");
  assert.equal(birthdayISO(date, dayFirst), "1994-04-25");
}
const input = { personA: a, personB: b };
assert.equal(CreateOrderSchema.safeParse(input).success, false);
assert.equal(CreateOrderSchema.safeParse({ ...input, thirdPartyConsent: true }).success, true);
const moments = new Set<string>();
const answers = new Set<string>();
for (const { key: high } of report.dimensions) {
  for (const { key: low } of report.dimensions) {
    if (high === low) continue;
    const testScores = { ...scores, unmatched: [], [high]: 99, [low]: 20 };
    for (const key of sceneKeys) {
      const copy = readingCopy(testScores, key);
      assert.ok(copy.moment && copy.words && copy.question && copy.answer);
      answers.add(copy.answer);
      moments.add(copy.moment);
    }
  }
}
assert.equal(moments.size, 15 + 6);
assert.equal(answers.size, 36);
const original = structuredClone(report);
for (const key of sceneKeys) {
  const result = personalize(report, key, a.date, b.date);
  assert.equal(result.scene, key);
  assert.equal(result.dimensions[0].key, scenes[key].focus);
  assert.equal(result.dimensions.length, 6);
  assert.deepEqual(result.scores, scores);
  for (const item of result.dimensions) assert.equal(item.score, scores[item.key]);
  assert.equal(new Set(result.actions).size, 3);
  assert.equal(result.theme.title, "The Almost Lovers");
  assert.equal(result.opening?.questionBasis, readingCopy(scores, key).questionBasis);
  assert.equal(result.opening?.question, readingCopy(scores, key).question);
  const different = personalize({ ...report, scores: close }, key, a.date, b.date);
  assert.notDeepEqual(result.actions, different.actions);
  assert.equal(different.theme.title, result.theme.title);
  assert.ok(result.theme.summary.includes(readingCopy(scores, key).answer));
  if (key === "ex") {
    assert.match(result.opening!.words, /___/);
    result.aspects.forEach((aspect, index) => assert.equal(aspect.friction, report.aspects[index].reflection));
  }
  assert.equal(publicLanding(`/questions/${key}`), `/questions/${key}`);
}
assert.deepEqual(report, original);
assert.equal(sceneForTopic("memories"), "ex");
assert.equal(sceneForTopic("conflict"), "again");
assert.equal(publicLanding("/myself"), "/myself");
assert.equal(publicLanding("/relationships"), "/relationships");
const quizResults = new Set<string>();
for (let mask = 0; mask < 2 ** questions.length; mask++) {
  const choices = questions.map((_, i) => (mask >> i) & 1);
  const result = portrait(choices);
  quizResults.add(result.title);
  const selected = questions.map((q, i) => q.choices[choices[i]]);
  for (const part of result.breakdown) {
    assert.ok(part.count >= 2 && part.count === part.examples.length);
    assert.ok(part.examples.every(example => selected.includes(example)));
  }
}
assert.equal(quizResults.size, 8);
const portraitExample = personalReading("1994-06-12");
assert.equal(portraitExample.sun.name, "Gemini");
assert.equal(portraitExample.venusSign, "Cancer");
assert.equal(portraitExample.moon.phase, "Waxing crescent");
const readings = Array.from({ length: 366 }, (_, day) =>
  personalReading(new Date(Date.UTC(2024, 0, day + 1)).toISOString().slice(0, 10)),
);
assert.equal(new Set(readings.map(r => r.core.title)).size, 12);
assert.equal(new Set(readings.map(r => r.moon.phase)).size, 8);
assert.equal(new Set(readings.map(r => r.venusSign)).size, 12);
assert.ok(readings.some(r => r.uncertainVenus));
assert.ok(readings.every(r => r.chapters.length === 3 && r.chapters.every(c => c.title && c.text)));
assert.equal(publicLanding("/report/private"), "/report/*");
assert.equal(publicLanding("/questions/private"), "其他页面");
console.log("relationship assertions passed: 78 pairs, 12 types, 6 scenes, contrast threshold and landing privacy");
