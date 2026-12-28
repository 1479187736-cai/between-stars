import { solarSign } from "@/lib/birthday-reading";
import { band, SCORE_BASELINE } from "@/lib/scoring";
import { signBasis } from "@/lib/connection";
import { signs } from "@/lib/zodiac";
import type { Dimension, DimensionKey } from "@/lib/types";

const signInterpretations = [
  "We read a shared sign as a familiar rhythm that can also magnify the same habit.",
  "Neighboring signs have different elements and styles. We use that small gap as a prompt about timing.",
  "Two signs apart pairs fire with air or earth with water. We read that as ease in finding common ground.",
  "Three signs apart share a way of taking action but have different elements. We read that as a source of both spark and friction.",
  "Four signs apart share an element. We use that overlap as a cue for what may come easily.",
  "Five signs apart share neither an element nor a way of taking action. We use that mismatch to explore why timing can feel just a little off.",
  "Opposite signs sit across the wheel from each other. We read that as two perspectives on the same need.",
];

const themeSymbols: Record<DimensionKey, string> = {
  emotional: "We read the Moon as comfort and the Sun as self-expression. Their contacts guide our questions about feeling understood.",
  communication: "Every pairing here includes Mercury, the symbol we use for speaking and listening.",
  attraction: "We look at the planets behind attraction, including Venus for what you like and Mars for how you act on it.",
  intimacy: "We look at how Venus or Mars connects with symbols of comfort, desire, intensity and boundaries.",
  conflict: "We look for signs of friction and ease when you try to reconnect. Mars represents how you react and Saturn represents boundaries.",
  longTerm: "We use Saturn for commitments, Jupiter for growth and shared Sun or Moon patterns for everyday rhythms.",
};

export function TypeBasis({ first, second }: { first: string; second: string }) {
  const a = solarSign(first);
  const b = solarSign(second);
  const { steps, element, start, profile } = signBasis(a.index, b.index);
  return <div className="type-basis">
    <p>{a.name} &amp; {b.name} · {steps === 0 ? "Same sign" : steps === 6 ? "Opposite signs" : steps + (steps === 1 ? " sign apart" : " signs apart")}</p>
    {(a.uncertain || b.uncertain) && <p className="cusp-note">Close to a sign change. The actual birth time and place could change this pairing.</p>}
    <details className="basis">
      <summary>Why this type?</summary>
      <p>We estimate each Sun sign at noon UTC on the birthday you entered. On the 12-sign wheel, we count the shortest path between them.</p>
      <p>{signInterpretations[steps]}</p>
      <p>{[1, 5, 6].includes(steps)
        ? "Every pair at this distance shares the same type."
        : <>Our guide uses that distance and the element of the starting sign on the shorter path in zodiac order, {signs[start][0]} ({element}).</>} This selects one of 12 labels, <strong>{profile.name}</strong>.</p>
      <p>We wrote a story for each of the 78 sign pairs. Your situation changes the prompts. The label is a symbolic starting point for reflection.</p>
    </details>
  </div>;
}

function signed(value: number) {
  return (value > 0 ? "+" : "") + value.toFixed(2);
}

const scoreRanges = {
  high: "75–95 range for possible strengths",
  mid: "60–74 range for mixed patterns",
  low: "35–59 range for areas to work on",
};

export function ScoreBasis({ dimension, names }: { dimension: Dimension; names: [string, string] }) {
  const { contributions, label, score } = dimension;
  if (!contributions) return null;
  if (!contributions.length) return <details className="basis score-basis">
    <summary>What did we check?</summary>
    <p>{themeSymbols[dimension.key]} None of the planet pairs for this theme fell within our angle limits.</p>
  </details>;
  const { aspect: strongest, points: impact } = contributions[0];
  const total = contributions.reduce((sum, item) => sum + item.points, 0);
  return <details className="basis score-basis">
    <summary>{label} · Why {score}?</summary>
    <p>{themeSymbols[dimension.key]}</p>
    <p className="leading-angle">
      <strong>{strongest.aLabel} ({names[0]}) &amp; {strongest.bLabel} ({names[1]})</strong>
      {strongest.separation !== undefined && <> are {strongest.separation.toFixed(1)}° apart</>}.{" "}
      We count this as {strongest.aspectKey === "opposition" ? "an" : "a"} {strongest.aspectLabel.toLowerCase()} ({strongest.angle}°{strongest.orbLimit !== undefined && <> ± {strongest.orbLimit}°</>}).{" "}
      {contributions.length > 1 ? "It has the biggest effect here" : "It’s the only matching angle here"}
      {impact > 0 ? " and adds " : " and subtracts "}{Math.abs(impact).toFixed(2)} points before rounding.
      {strongest.stability === 0.5 && " It gets half weight because the birth time is uncertain."}
    </p>
    <details className="score-math">
      <summary>See the full calculation</summary>
      <p>We chose {SCORE_BASELINE} as a starting point in the mixed range. We then apply {contributions.length === 1 ? "one matching angle" : contributions.length + " matching angles"} across the two charts. Planet order: {names[0]} · {names[1]}.</p>
      <ul>{contributions.map(({ aspect, points, value, weight }) => (
        <li key={aspect.aKey + "-" + aspect.bKey}>
          <div><strong>{aspect.aLabel} {aspect.aspectLabel.toLowerCase()} {aspect.bLabel}</strong><b>{signed(points)}</b></div>
          <small>{aspect.separation !== undefined && `${aspect.separation.toFixed(1)}° measured · `}{aspect.angle}° target{aspect.orbLimit && ` ±${aspect.orbLimit}°`}</small>
          <small>{aspect.orb.toFixed(1)}° from exact{aspect.stability === 0.5 && " · Time-sensitive, half weight"}</small>
          <small>{value} × {weight} × {aspect.strength} × {aspect.stability ?? 1} × 5</small>
        </li>
      ))}</ul>
      <p><strong>{SCORE_BASELINE} {total >= 0 ? "+" : "−"} {Math.abs(total).toFixed(2)} → {score}</strong> · Rounded and limited to 35–95. Displayed changes use two decimals.</p>
      <p>Each line multiplies the angle’s value for this theme, the planet pair’s weight, its strength, time stability and a scale of 5. Strength depends on the planets and how close the angle is to exact.</p>
      {contributions.some(item => item.aspect.stability === 0.5) && <p>For an unknown time we use local noon. If the same angle falls outside its allowed range at the start or end of the day, we halve its effect.</p>}
      <p>Our guide uses three ranges to choose the interpretation. Your score falls in the {scoreRanges[band(score)]}. These are our editorial rules for reflection.</p>
    </details>
  </details>;
}
