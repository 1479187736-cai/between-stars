import { signLabel } from "./astrology";
import type {
  Dimension,
  DimensionKey,
  NatalChart,
  PreviewData,
  ReportAspect,
  ReportData,
  Scores,
  SynastryAspect,
} from "./types";

const DIMENSION_LABELS: Record<DimensionKey, string> = {
  emotional: "Emotional connection",
  communication: "Communication",
  attraction: "Attraction",
  intimacy: "Intimacy",
  conflict: "Conflict repair",
  longTerm: "Long-term rhythm",
};

const DIMENSION_ORDER: DimensionKey[] = [
  "emotional",
  "communication",
  "attraction",
  "intimacy",
  "conflict",
  "longTerm",
];

const DIMENSION_PAIRS: Record<DimensionKey, [string, string][]> = {
  emotional: [
    ["moon", "moon"],
    ["moon", "sun"],
    ["moon", "venus"],
  ],
  communication: [
    ["mercury", "mercury"],
    ["mercury", "moon"],
    ["mercury", "sun"],
  ],
  attraction: [
    ["venus", "mars"],
    ["venus", "venus"],
    ["mars", "mars"],
    ["sun", "venus"],
    ["sun", "mars"],
  ],
  intimacy: [
    ["venus", "moon"],
    ["venus", "pluto"],
    ["mars", "moon"],
    ["venus", "saturn"],
    ["mars", "pluto"],
  ],
  conflict: [
    ["mars", "mars"],
    ["mars", "saturn"],
    ["sun", "mars"],
    ["moon", "mars"],
    ["mercury", "mars"],
  ],
  longTerm: [
    ["sun", "saturn"],
    ["moon", "saturn"],
    ["jupiter", "saturn"],
    ["sun", "sun"],
    ["moon", "moon"],
    ["venus", "saturn"],
  ],
};

const ASPECT_VERB: Record<string, string> = {
  conjunction: "meets",
  opposition: "faces",
  trine: "flows with",
  square: "presses against",
  sextile: "opens to",
};

function band(score: number): "high" | "mid" | "low" {
  if (score >= 75) return "high";
  if (score >= 60) return "mid";
  return "low";
}

function aspectSentence(aspect: SynastryAspect) {
  return `Your ${aspect.aLabel} ${ASPECT_VERB[aspect.aspectKey] ?? "meets"} their ${aspect.bLabel}`;
}

function dimensionAspect(aspects: SynastryAspect[], dimension: DimensionKey) {
  const matches = aspects.filter((aspect) =>
    DIMENSION_PAIRS[dimension].some(
      ([a, b]) =>
        (aspect.aKey === a && aspect.bKey === b) || (aspect.aKey === b && aspect.bKey === a),
    ),
  );
  // Prefer a contact that exists across the whole unknown-time window. If the
  // only match is approximate, leave it out rather than stating it as fact.
  return matches.find((aspect) => (aspect.stability ?? 1) >= 1);
}

const EXPLANATIONS: Record<DimensionKey, Record<"high" | "mid" | "low", string>> = {
  emotional: {
    high: "There is a felt sense of home here. You tend to read each other's mood before either of you explains it, and comfort arrives without much performance.",
    mid: "Warmth is there, but it arrives in different languages. One of you needs words; the other needs presence. The connection grows when both are treated as valid.",
    low: "This is the area that asks for the most patience. You may care deeply and still miss each other's emotional cues, especially when tired or stressed.",
  },
  communication: {
    high: "Conversation has a natural momentum. You can move from small talk to the real thing without much gear-shifting, and humor usually survives the serious parts.",
    mid: "You can talk about almost anything, but not always in the same order. One of you processes out loud; the other needs time to name what is real.",
    low: "Words can get tangled here. The intention is often better than the delivery, and silence can be read as something it isn't.",
  },
  attraction: {
    high: "The pull is obvious and doesn't need to be manufactured. You each bring a different kind of heat, which keeps the dynamic from feeling flat.",
    mid: "The chemistry is real, though it runs hotter in some seasons than others. Novelty and shared challenges keep it from becoming routine.",
    low: "The spark is not the issue; sustaining it is. Without novelty and direct desire, the connection can drift into friendly autopilot.",
  },
  intimacy: {
    high: "Closeness tends to deepen rather than dilute. You can be soft with each other without losing the edge that makes the connection interesting.",
    mid: "Closeness is possible, but it asks for translation. One of you moves toward vulnerability quickly; the other tests the water first.",
    low: "Vulnerability may feel riskier than it looks from the outside. One of you may reach for closeness while the other instinctively protects their independence.",
  },
  conflict: {
    high: "You repair well. Disagreements may still sting, but you tend to find your way back to the same side of the table.",
    mid: "You can repair, but the route is not automatic. Under pressure, one of you wants immediacy and the other wants space.",
    low: "Conflict is the growing edge. The same argument can return in new clothes until both of you change the choreography.",
  },
  longTerm: {
    high: "This is a connection that can hold a long horizon. The bond has enough structure to survive ordinary seasons, not just the cinematic ones.",
    mid: "There is enough substance for something lasting, but the practical rhythms need conscious design. Love alone won't set the calendar.",
    low: "The long view needs more scaffolding. Shared logistics, rhythm and repair habits matter more here than grand declarations.",
  },
};

const ADVICE: Record<DimensionKey, Record<"high" | "mid" | "low", string>> = {
  emotional: {
    high: "Protect the quiet rituals that make the bond feel like home — the check-in text, the shared meal, the walk without phones.",
    mid: "Ask directly for the kind of comfort you want. Don't make the other person guess your language.",
    low: "Name the feeling before the argument. 'I felt alone in that moment' lands differently than 'you don't care.'",
  },
  communication: {
    high: "Use the ease you have. Say the difficult thing early, while the goodwill is still in the room.",
    mid: "Try a 'what I heard' check before responding. It slows the loop down enough to catch a misread.",
    low: "Put the hard conversation on a walk or a drive. Side-by-side often works better than face-to-face.",
  },
  attraction: {
    high: "Keep some mystery and some separate life. Desire needs a little distance to stay awake.",
    mid: "Plan something unfamiliar together once a month. Novelty is fuel for this dynamic.",
    low: "Talk about desire directly, without turning it into a performance review. Specific beats vague.",
  },
  intimacy: {
    high: "Let the softness be mutual. Don't let one person become the emotional manager.",
    mid: "Trade one honest need each week. Small, specific, and reciprocal.",
    low: "Start with safety, not intensity. Closeness grows faster when nobody is being tested.",
  },
  conflict: {
    high: "Keep doing the repair. The way you come back matters more than the fact that you argued.",
    mid: "Agree on a pause phrase before the next argument. 'I need 30 minutes' is a bridge, not a door.",
    low: "Separate the issue from the verdict on the relationship. One hard conversation is not the whole story.",
  },
  longTerm: {
    high: "Build the boring infrastructure: money talks, calendars, and what 'home' means. It will protect the romance.",
    mid: "Put one recurring ritual on the calendar — monthly, not aspirational.",
    low: "Talk about the practical future in small pieces. Big state-of-the-union talks create more heat than clarity.",
  },
};

const PAIR_THEMES: Record<string, { title: string; pattern: string; gift: string; friction: string }> = {
  "sun-moon": {
    title: "Identity and instinct",
    pattern: "One of you leads with identity; the other leads with emotional instinct. The two are in constant conversation.",
    gift: "You can light each other up and soothe each other, often in the same afternoon.",
    friction: "One of you may end up carrying the emotional weather for both. Naming that out loud keeps it from becoming a role.",
  },
  "moon-moon": {
    title: "Emotional weather",
    pattern: "Your emotional rhythms are closely tuned, for better and for more intense.",
    gift: "Comfort is easy to give and easy to receive. You notice each other's shifts early.",
    friction: "When one of you is low, the other can catch it. Separate the feeling from the person before trying to fix it.",
  },
  "venus-mars": {
    title: "Desire and pursuit",
    pattern: "One of you attracts; the other pursues. The dance is part of the pleasure.",
    gift: "There is real chemistry here, the kind that makes ordinary evenings feel less ordinary.",
    friction: "Pursuit can turn into pressure if the pace isn't named. Desire works better as an invitation than a test.",
  },
  "venus-venus": {
    title: "Affection languages",
    pattern: "You show affection in different dialects. The feeling may be equal even when the gesture isn't.",
    gift: "You can learn each other's taste and make the relationship feel custom-made.",
    friction: "One of you may give what they want to receive. Ask for your language directly.",
  },
  "mercury-mercury": {
    title: "The conversation",
    pattern: "Your minds meet in a particular rhythm: fast, curious, sometimes overlapping.",
    gift: "You can talk your way into understanding, and humor gives you a shared back door.",
    friction: "When tired, the same speed becomes interruption. Slow the exchange before it becomes a contest.",
  },
  "mars-mars": {
    title: "Drive and friction",
    pattern: "Two engines, different gears. You both want to move, but not always at the same speed.",
    gift: "You can get things done together and keep each other honest.",
    friction: "Under stress, the same energy becomes a power struggle. Put the competition outside the relationship.",
  },
  "mars-saturn": {
    title: "Drive and resistance",
    pattern: "One of you pushes forward; the other applies the brakes. The tension is between momentum and durability.",
    gift: "You can turn raw impulse into something that actually holds. The relationship gets stronger when effort is shared.",
    friction: "The brake can feel like doubt, and the push can feel like pressure. Name the fear underneath the pace.",
  },
  "sun-saturn": {
    title: "Commitment and weight",
    pattern: "One of you brings direction; the other brings structure. The bond can feel serious quickly.",
    gift: "You can build something that lasts, with real follow-through.",
    friction: "Care can start to feel like duty. Make room for play so the structure doesn't become the whole story.",
  },
  "moon-saturn": {
    title: "Care and boundaries",
    pattern: "Emotional needs meet responsibility. The bond asks for steadiness, not just intensity.",
    gift: "You can offer each other a kind of reliability that is rare.",
    friction: "Warmth can feel conditional when one of you is protecting themselves. Say the soft thing before the practical thing.",
  },
  "venus-saturn": {
    title: "Affection and consistency",
    pattern: "Love is expressed through presence, effort and time rather than constant novelty.",
    gift: "You can make each other feel chosen, not just wanted.",
    friction: "The relationship can become too serious too fast. Leave room for lightness.",
  },
  "jupiter-saturn": {
    title: "Growth and guardrails",
    pattern: "One of you wants to expand; the other wants to secure. Both instincts are useful.",
    gift: "You can turn a big idea into a real plan.",
    friction: "One may read caution as doubt, the other may read enthusiasm as recklessness. Name the fear behind the position.",
  },
  "sun-pluto": {
    title: "Power and presence",
    pattern: "There is a strong gravitational pull around identity and control.",
    gift: "You can see each other's hidden strength and call it forward.",
    friction: "The dynamic can become all-or-nothing. Keep separate sources of power.",
  },
  "moon-pluto": {
    title: "Depth and exposure",
    pattern: "Emotional truth runs deep and can surface quickly.",
    gift: "You can be more honest with each other than with most people.",
    friction: "Intensity can tip into surveillance or emotional flooding. Slow down before going deeper.",
  },
  "venus-pluto": {
    title: "Desire and transformation",
    pattern: "Attraction has a transformative edge; it changes how you see yourselves.",
    gift: "You can make each other feel desired in a way that feels fated.",
    friction: "Desire can become possession. Keep the choice alive.",
  },
  "mars-pluto": {
    title: "Will and intensity",
    pattern: "Two strong wills meet. The energy is potent and not always gentle.",
    gift: "You can move mountains together when you share a direction.",
    friction: "The same force can become control. Agree on what is not up for negotiation.",
  },
  "mercury-jupiter": {
    title: "Ideas and optimism",
    pattern: "Conversation expands. You make each other think bigger.",
    gift: "You can turn a small idea into a shared adventure.",
    friction: "Enthusiasm can outrun detail. Put one person in charge of the practical check.",
  },
  "mercury-saturn": {
    title: "Words and precision",
    pattern: "Communication is careful, specific, and sometimes slower than the feeling.",
    gift: "You can say the thing that other people avoid.",
    friction: "Precision can land as criticism. Lead with warmth, then the correction.",
  },
  "sun-venus": {
    title: "Warmth and admiration",
    pattern: "You genuinely like each other's style. Affection is visible.",
    gift: "You can make each other feel admired, not just loved.",
    friction: "Pleasantness can paper over the harder conversation. Don't mistake harmony for agreement.",
  },
  "moon-venus": {
    title: "Softness and affection",
    pattern: "Care and affection move together. Tenderness is part of the bond's language.",
    gift: "You can create a private world that feels good to come home to.",
    friction: "Comfort can become avoidance. Let the difficult feeling in before it gets loud.",
  },
  "sun-mars": {
    title: "Spark and direction",
    pattern: "Identity and drive are linked. You activate each other.",
    gift: "You can motivate each other and make things happen.",
    friction: "The same spark can become a contest. Cheer for each other out loud.",
  },
  "moon-mars": {
    title: "Feeling and reaction",
    pattern: "Emotions move quickly into action. The bond has a short fuse and a warm center.",
    gift: "You can respond to each other fast and make the other feel seen.",
    friction: "Reactivity can outrun understanding. Put a pause between the feeling and the move.",
  },
  "mercury-moon": {
    title: "Words and feelings",
    pattern: "Thinking and feeling are closely linked. Conversation can be soothing or sharp.",
    gift: "You can put words to what the other is feeling.",
    friction: "Analysis can replace listening. Ask whether the other wants a solution or company.",
  },
  "mercury-sun": {
    title: "Voice and identity",
    pattern: "One of you puts the other's identity into words. Recognition is part of the attraction.",
    gift: "You can help each other feel understood and articulate.",
    friction: "One voice can dominate the story. Leave space for the other's version.",
  },
  "jupiter-jupiter": {
    title: "Shared horizon",
    pattern: "You share a sense of what a good life looks like, or you enjoy arguing about it.",
    gift: "You can grow in the same direction without becoming the same person.",
    friction: "Shared optimism can miss the details. Make room for the realistic voice.",
  },
};

function pairTheme(aspect: SynastryAspect) {
  return (
    PAIR_THEMES[`${aspect.aKey}-${aspect.bKey}`] ??
    PAIR_THEMES[`${aspect.bKey}-${aspect.aKey}`] ?? {
      title: `${aspect.aLabel} and ${aspect.bLabel}`,
      pattern: "These two parts of your charts are in an active conversation.",
      gift: "The exchange gives the relationship a distinct texture.",
      friction: "Under stress, the same exchange can become a loop. Name it before it names you.",
    }
  );
}

function toneGift(tone: string) {
  if (tone === "harmony") return "The exchange is easy to access. It gives you a default way back to each other.";
  if (tone === "tension") return "The friction is productive when it is conscious. It keeps the relationship from going numb.";
  return "The intensity is part of the attraction. It makes the connection hard to ignore.";
}

function toneFriction(tone: string) {
  if (tone === "harmony") return "Ease can become assumption. Don't let the smooth parts do all the work.";
  if (tone === "tension") return "Under pressure, the same difference can become a recurring argument.";
  return "Intensity can tip into enmeshment or power struggles. Keep room to breathe.";
}

function themeTitle(aspect: SynastryAspect) {
  const key = `${aspect.aKey}-${aspect.bKey}`;
  const reverse = `${aspect.bKey}-${aspect.aKey}`;
  const pair = PAIR_THEMES[key] ?? PAIR_THEMES[reverse];
  if (pair) return pair.title;

  if (["moon", "sun"].includes(aspect.aKey) && ["moon", "sun"].includes(aspect.bKey)) return "A quiet kind of gravity";
  if (["venus", "mars"].includes(aspect.aKey) && ["venus", "mars"].includes(aspect.bKey)) return "Magnetic, with a mind of its own";
  if (aspect.aKey === "mercury" || aspect.bKey === "mercury") return "The conversation that keeps going";
  if (aspect.aKey === "saturn" || aspect.bKey === "saturn") return "Slow-burning, built to last";
  return "Two charts, one interesting weather";
}

export function buildDimensions(scores: Scores, aspects: SynastryAspect[]): Dimension[] {
  return DIMENSION_ORDER.map((key) => {
    const score = scores[key];
    const b = band(score);
    const aspect = dimensionAspect(aspects, key);
    const sentence = aspect ? aspectSentence(aspect).replace(/^Your /, "your ") : "";
    const bridge = aspect ? ` The way ${sentence} is part of this pattern.` : "";
    return {
      key,
      label: DIMENSION_LABELS[key],
      score,
      explanation: `${EXPLANATIONS[key][b]}${bridge}`,
      advice: ADVICE[key][b],
    };
  });
}

export function buildReportAspects(aspects: SynastryAspect[]): ReportAspect[] {
  return aspects.slice(0, 3).map((aspect) => {
    const pair = pairTheme(aspect);
    return {
      title: `${aspect.aLabel} ${aspect.aspectLabel} ${aspect.bLabel}`,
      orb: `${aspect.orb.toFixed(1)}° orb`,
      tone: aspect.tone,
      pattern: pair.pattern,
      gift: pair.gift || toneGift(aspect.tone),
      friction: pair.friction || toneFriction(aspect.tone),
      uncertain: (aspect.stability ?? 1) < 1,
    };
  });
}

export function buildActions(scores: Scores, dimensions: Dimension[]): string[] {
  const lowest = [...dimensions].sort((a, b) => a.score - b.score).slice(0, 2);
  const actions = lowest.map((d) => d.advice);
  const extra =
    scores.attraction >= 78
      ? "Keep a little separate life. The bond stays interesting when both of you remain slightly unknowable."
      : "Put one recurring ritual on the calendar. Consistency is the quiet engine of this connection.";
  return [...actions, extra].slice(0, 3);
}

export function buildTheme(scores: Scores, aspects: SynastryAspect[]) {
  const top = aspects.find((aspect) => (aspect.stability ?? 1) >= 1) ?? aspects[0];
  const highest = [...Object.entries(scores)]
    .filter(([key]) => key !== "overall")
    .sort((a, b) => b[1] - a[1])[0];
  const lowest = [...Object.entries(scores)]
    .filter(([key]) => key !== "overall")
    .sort((a, b) => a[1] - b[1])[0];

  const highLabel = DIMENSION_LABELS[highest[0] as DimensionKey] ?? "connection";
  const lowLabel = DIMENSION_LABELS[lowest[0] as DimensionKey] ?? "growth";

  return {
    title: top ? themeTitle(top) : "Two charts, one interesting weather",
    summary: `The strongest current is ${highLabel.toLowerCase()}; the growing edge is ${lowLabel.toLowerCase()}. ${
      top ? `The defining note is this: ${aspectSentence(top)}.` : ""
    } This is a connection that rewards attention more than assumption.`,
  };
}

export function buildPreview(
  chartA: NatalChart,
  chartB: NatalChart,
  aspects: SynastryAspect[],
  scores: Scores,
): PreviewData {
  const stable = aspects.filter((aspect) => (aspect.stability ?? 1) >= 1);
  const harmony = stable.find((a) => a.tone === "harmony");
  const tension = stable.find((a) => a.tone === "tension");
  const theme = buildTheme(scores, aspects);

  return {
    theme: theme.title,
    strength: harmony
      ? `${aspectSentence(harmony)}. ${pairTheme(harmony).gift}`
      : `${signLabel(chartA, "sun")} and ${signLabel(chartB, "sun")} bring different instincts to the same room.`,
    watch: tension
      ? `${aspectSentence(tension)}. ${pairTheme(tension).friction}`
      : "The relationship asks for translation, not assumption.",
    teaser:
      "The full report reads all six dimensions, the three defining aspects, and the practical patterns behind them.",
  };
}

export function buildTemplateReport(
  chartA: NatalChart,
  chartB: NatalChart,
  aspects: SynastryAspect[],
  scores: Scores,
): ReportData {
  const dimensions = buildDimensions(scores, aspects);
  const theme = buildTheme(scores, aspects);
  const reportAspects = buildReportAspects(aspects);

  return {
    version: 1,
    people: {
      a: {
        name: chartA.input.name,
        sun: signLabel(chartA, "sun"),
        moon: signLabel(chartA, "moon"),
        ascendant: signLabel(chartA, "ascendant"),
        venus: chartA.placements.venus ? signLabel(chartA, "venus") : "",
        mars: chartA.placements.mars ? signLabel(chartA, "mars") : "",
      },
      b: {
        name: chartB.input.name,
        sun: signLabel(chartB, "sun"),
        moon: signLabel(chartB, "moon"),
        ascendant: signLabel(chartB, "ascendant"),
        venus: chartB.placements.venus ? signLabel(chartB, "venus") : "",
        mars: chartB.placements.mars ? signLabel(chartB, "mars") : "",
      },
    },
    scores,
    theme,
    dimensions,
    aspects: reportAspects,
    actions: buildActions(scores, dimensions),
    share: {
      headline: `${chartA.input.name} & ${chartB.input.name}`,
      summary: theme.summary,
      score: scores.overall,
    },
    generatedAt: new Date().toISOString(),
    interpretationMode: "template",
    timeKnown: { a: chartA.timeKnown, b: chartB.timeKnown },
    engine: "Moshier ephemeris via circular-natal-horoscope-js · tropical · Placidus",
  };
}

export { DIMENSION_LABELS, DIMENSION_ORDER };
