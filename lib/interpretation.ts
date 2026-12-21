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
    high: "A short “home yet?” after a hard day can feel like an embrace. You may notice a change in each other’s voice before either of you mentions it.",
    mid: "After a bad day, one of you may offer a plan while the other is still hoping for a hug. Both can leave that exchange feeling unheard.",
    low: "A slower reply can feel like distance when you already feel vulnerable. The other person may have missed the moment you reached out.",
  },
  communication: {
    high: "A joke in the middle of a serious conversation may help you both relax enough to say what has been on your mind.",
    mid: "One of you may talk through several possibilities out loud. The other may hear the first idea as a decision already made.",
    low: "A one-word reply like “fine” can send you back through the entire conversation, looking for the moment it went wrong.",
  },
  attraction: {
    high: "You say goodbye and then stand outside talking for another half hour. The spark may be easiest to feel when you have already run out of excuses to stay.",
    mid: "You might feel closer on a spontaneous walk than on a carefully planned date. A change of setting can bring back your curiosity about each other.",
    low: "You might trade messages all day and still wonder whether the other person is flirting. Subtle invitations can be easy to miss here.",
  },
  intimacy: {
    high: "Small admissions can come easily here. Sharing an embarrassing memory may make it easier for the other person to tell you what they worry about now.",
    mid: "One of you might tell a very personal story early on. The other may show trust more slowly, by inviting you into everyday routines.",
    low: "A request for a night alone can sound like a step away just when the other person feels ready to open up.",
  },
  conflict: {
    high: "You may notice when a disagreement has gone off course. A small admission like “I said that badly” can soften the next few minutes.",
    mid: "One of you may need a walk before talking. The other may spend that silence wondering whether the conversation will ever resume.",
    low: "A fight about a late reply can turn into a list of every time someone felt forgotten. By then, the original request may be hard to hear.",
  },
  longTerm: {
    high: "“We should do that someday” may quickly become a date on the calendar. Following through on small promises can make bigger plans easier to discuss.",
    mid: "You might agree on the big picture and still picture very different Sundays. One person imagines a house full of friends and the other wants a slow morning together.",
    low: "If one person always makes the plans, a missed weekend can start to feel like a question of who cares more.",
  },
};

const ADVICE: Record<DimensionKey, Record<"high" | "mid" | "low", string>> = {
  emotional: {
    high: "Ask which small gesture made them feel cared for this week. Repeat it on a busy day.",
    mid: "Try asking, “Would you like company, advice, or a little quiet?”",
    low: "Be specific about the moment. “I felt alone after that meeting. Could we talk for ten minutes tonight?”",
  },
  communication: {
    high: "Use a calm moment to bring up the small thing you have been rehearsing in your head.",
    mid: "Open with “I’m still thinking this through. Can I try an idea out loud?”",
    low: "Before you reread the thread, ask, “Did that land the way I meant it?” Try a call if the tone still feels unclear.",
  },
  attraction: {
    high: "Tell them which moment you kept thinking about on the way home. Give them room to share theirs.",
    mid: "Take turns choosing a place neither of you has tried. Pick the first one together tonight.",
    low: "Try a clear invitation they can comfortably decline. “Would you like to make Friday a date?”",
  },
  intimacy: {
    high: "Return to something personal they shared last week and ask how it feels today.",
    mid: "Ask, “Is this a good time to talk about something personal?” Let the answer set the pace.",
    low: "Pair a boundary with a time to reconnect. “I need tonight to myself. Can we have breakfast tomorrow?”",
  },
  conflict: {
    high: "Once things settle, ask what helped each of you feel heard. Save that phrase for next time.",
    mid: "Agree on a time to come back before stepping away. “Can we pick this up at eight?”",
    low: "Stay with one incident. Try “When plans changed, I felt left out. Could you text me next time?”",
  },
  longTerm: {
    high: "Choose one ordinary routine you both want to keep when life gets busy. Put the next one on the calendar.",
    mid: "Describe your ideal ordinary weekend to each other. Pick one part of each version to try.",
    low: "Trade responsibility for planning the next two dates. Agree on a budget and a day first.",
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
    title: "When you want different speeds",
    pattern: "One of you may be ready to book the tickets while the other is still checking dates and costs.",
    gift: "Together you can turn a spur-of-the-moment idea into a plan you can both afford.",
    friction: "A request for more time can sound like rejection. Ask which detail needs sorting out before you decide.",
  },
  "sun-saturn": {
    title: "The promise in showing up",
    pattern: "When one of you mentions a goal in passing, the other may remember it weeks later and ask how it went.",
    gift: "Remembering the day of an interview or saving an evening to celebrate can make someone feel chosen.",
    friction: "Checking in can feel like checking up. Ask how much support the other person wants.",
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
    pattern: "A playful challenge can get both of you moving, from signing up for a run to taking the first step on a project.",
    gift: "An enthusiastic “I’ll go with you” can make a daunting first step feel possible.",
    friction: "A suggestion can sound like a dare. Ask if they want encouragement before pushing them to try again.",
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
      pattern: "Notice who makes the first move when a plan changes and who waits to see what the other wants.",
      gift: "A small change of plan can give you a chance to surprise each other with a thoughtful alternative.",
      friction: "If you keep having the same debate, take turns naming the one thing each of you wants to protect.",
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
  return `${aspect.aLabel} and ${aspect.bLabel} in your relationship`;
}

export function buildDimensions(scores: Scores, aspects: SynastryAspect[]): Dimension[] {
  return DIMENSION_ORDER.map((key) => {
    const score = scores[key];
    const b = band(score);
    const aspect = dimensionAspect(aspects, key);
    const bridge = aspect ? ` ${aspectSentence(aspect)}.` : "";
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
      ? "Choose an activity you each enjoy on your own. On your next date, share one detail the other person would never have guessed."
      : "Set aside ten minutes on Sunday to tell each other one thing you appreciated this week.";
  return [...actions, extra].slice(0, 3);
}

const STRENGTHS: Record<DimensionKey, string> = {
  emotional: "noticing when the other person needs comfort",
  communication: "finding words for a difficult feeling",
  attraction: "turning an ordinary moment into a reason to linger",
  intimacy: "letting each other see the parts you usually keep private",
  conflict: "reconnecting after a disagreement",
  longTerm: "following through on small promises",
};

const QUESTIONS: Record<DimensionKey, string> = {
  emotional: "What helps you feel cared for on a bad day?",
  communication: "When a text feels cold, how do you check what it meant?",
  attraction: "How do you each show someone you want to get closer?",
  intimacy: "When do you feel safe enough to open up?",
  conflict: "When one of you needs a pause, how will the other know you’re coming back?",
  longTerm: "What would an ordinary Sunday together look like a year from now?",
};

function rankedDimensions(scores: Scores) {
  return [...DIMENSION_ORDER].sort((a, b) => scores[b] - scores[a]);
}

export function buildTheme(scores: Scores, aspects: SynastryAspect[]) {
  const top = aspects.find((aspect) => (aspect.stability ?? 1) >= 1);
  const ranked = rankedDimensions(scores);
  const strongest = ranked[0];
  const weakest = ranked[ranked.length - 1];
  return {
    title: top ? themeTitle(top) : DIMENSION_LABELS[strongest],
    summary: `Your charts highlight ${STRENGTHS[strongest]}. One question to explore together: ${QUESTIONS[weakest]}`,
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
  const ranked = rankedDimensions(scores);

  return {
    theme: theme.title,
    strength: harmony
      ? `${aspectSentence(harmony)}. ${pairTheme(harmony).gift}`
      : `${signLabel(chartA, "sun")} and ${signLabel(chartB, "sun")} may find common ground in ${STRENGTHS[ranked[0]]}.`,
    watch: tension
      ? `${aspectSentence(tension)}. ${pairTheme(tension).friction}`
      : QUESTIONS[ranked[ranked.length - 1]],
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
