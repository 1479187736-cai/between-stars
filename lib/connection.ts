import type { DimensionKey, Scores } from "./types";

// These are editorial archetypes, not predictions or additional chart scores.
function type(
  slug: string,
  mark: string,
  name: string,
  line: string,
  gift: string,
  friction: string,
  practice: string,
) {
  return { slug, mark, name, line, gift, friction, practice };
}
export const types = {
  magnetic: type(
    "magnetic-chaos",
    "M17 19a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 11 23 3M20 14l9-5M21 19h7M8 19l2-3 2 3-2 3Z",
    "Magnetic Chaos",
    "The spark comes easily. The apology takes practice.",
    "You can make a five-minute conversation feel like a first date.",
    "A warm reunion can feel like a resolution even when the original question never got answered.",
    "After a truce, ask: “What do we want to do differently next time?”",
  ),
  almost: type(
    "almost-lovers",
    "M13 5a11 11 0 0 0 0 22Q5 16 13 5ZM19 5a11 11 0 0 1 0 22q8-11 0-22ZM16 13v6m-3-3h6",
    "The Almost Lovers",
    "It’s easier to share a secret than to ask where this is going.",
    "Small confidences can build an unusually private world.",
    "A late-night conversation can mean intimacy to one of you and commitment to the other.",
    "Name one expectation you have been treating as an agreement.",
  ),
  mirror: type(
    "emotional-mirror",
    "M16 3v26M12 7a9 9 0 0 0 0 18ZM20 7a9 9 0 0 1 0 18ZM9 14v4m14-4v4",
    "Emotional Mirror",
    "You notice the same shift in the room. You may read it differently.",
    "A small change in tone rarely goes unnoticed.",
    "When one person goes quiet, the other may echo it instead of checking in.",
    "Separate what you noticed from the story you told yourself about it.",
  ),
  slow: type(
    "slow-burn",
    "M20 4A12 12 0 1 0 28 21 12 12 0 0 1 20 4ZM24 6v8m-4-4h8",
    "The Slow Burn",
    "The little things add up before the fireworks arrive.",
    "Keeping a small promise can mean more here than a dramatic gesture.",
    "A comfortable routine can leave both people wondering who will make the next move.",
    "Make one ordinary invitation unmistakably intentional.",
  ),
  spark: type(
    "electric-spark",
    "M18 2 6 18h9l-2 12 13-18h-9ZM5 6l3 3m16 14 3 3",
    "Electric Spark",
    "One more message easily becomes one more hour.",
    "Curiosity can turn a chance conversation into an adventure.",
    "Fast exchanges leave little room to notice a difference in pace.",
    "Notice how the connection feels on a quiet day, too.",
  ),
  haven: type(
    "safe-haven",
    "M3 16a13 13 0 1 0 26 0 13 13 0 1 0-26 0ZM8 17l8-8 8 8M11 15v7h10v-7",
    "Safe Haven",
    "You can put the day down when you’re together.",
    "Even an unremarkable evening can feel restorative.",
    "Protecting the peace can make a small disappointment hard to mention.",
    "Make space for one honest preference before you agree on a plan.",
  ),
  pull: type(
    "push-and-pull",
    "M3 12h24l-6-6M29 20H5l6 6M4 8v1m24 14v1",
    "Push & Pull",
    "A step closer can bring a need for breathing room.",
    "You may discover new ways to balance closeness and independence.",
    "An unanswered message can become a test neither person knew they were taking.",
    "Distinguish a request for space from a request to end the conversation.",
  ),
  parallel: type(
    "parallel-worlds",
    "M10 5v22M22 5v22M5 11h10M17 21h10M7 8l3-4 3 4m6 16 3 4 3-4",
    "Parallel Worlds",
    "The same evening can look very different on your two calendars.",
    "Different priorities give each of you a window into another way of living.",
    "A spontaneous plan can sound like affection to one person and disruption to the other.",
    "Compare your ideal ordinary Tuesdays, not your dream vacations.",
  ),
  contrast: type(
    "perfect-contrast",
    "M3 16a13 13 0 1 0 26 0 13 13 0 1 0-26 0ZM16 3c-12 6 12 20 0 26M8 15v2m16-2v2",
    "Perfect Contrast",
    "What one of you overlooks, the other often catches.",
    "One perspective can put a useful twist on a familiar problem.",
    "Helpful suggestions can land as corrections when the other person wants company.",
    "Before offering a fix, ask whether listening would be more helpful.",
  ),
  quiet: type(
    "quiet-devotion",
    "M16 2Q17 15 29 16 17 17 16 30 15 17 3 16 15 15 16 2ZM25 3v6m-3-3h6M6 23v6m-3-3h6",
    "Quiet Devotion",
    "Care shows up in the details you remember.",
    "Remembering a difficult deadline can feel as intimate as a love letter.",
    "Practical help may go unnoticed when someone is listening for reassurance.",
    "Put a sentence behind a gesture: “I remembered how heavy today was.”",
  ),
  friends: type(
    "best-friends-in-love",
    "M19 16a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM29 16a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 2v4m0 20v4",
    "Best Friends in Love",
    "The inside jokes might be your most fluent love language.",
    "Conversation makes it easy to keep discovering each other.",
    "A joke can take the edge off a vulnerable moment and accidentally end it.",
    "Try saying the sincere part before the punchline.",
  ),
  fire: type(
    "wildfire",
    "M15 2c1 9-11 12-9 20a10 10 0 0 0 20-2q0-5-4-9l-2 5Q21 8 15 2ZM16 18q-8 9 0 12 8-3 0-12Z",
    "Wildfire",
    "The spark moves faster than the plans.",
    "You can give each other the courage to try something new.",
    "An exciting weekend can hide a real difference in what you want the next month to look like.",
    "Pick one promise small enough to keep on an ordinary weeknight.",
  ),
};
export const typeList = Object.values(types);
export type ConnectionType = (typeof typeList)[number];

// The quick lens only uses the angular distance between Sun signs and their elements.
// Fire, earth, air and water repeat in this order from Aries. Keep the pair symmetric.
const quickMap: (keyof typeof types)[][] = [
  ["spark", "quiet", "friends", "mirror"],
  ["parallel", "parallel", "parallel", "parallel"],
  ["friends", "haven", "friends", "haven"],
  ["magnetic", "pull", "magnetic", "pull"],
  ["fire", "slow", "spark", "haven"],
  ["almost", "almost", "almost", "almost"],
  ["contrast", "contrast", "contrast", "contrast"],
];
export function signType(a: number, b: number) {
  const d = Math.abs(a - b);
  const start = d > 6 ? Math.max(a, b) : Math.min(a, b);
  return types[quickMap[Math.min(d, 12 - d)][start % 4]];
}

const dimensions: Record<DimensionKey, [string, string]> = {
  attraction: ["Attraction", "feeling a spark"],
  conflict: ["Conflict repair", "finding your way back after a fight"],
  intimacy: ["Intimacy", "letting someone get close"],
  communication: ["Communication", "putting a feeling into words"],
  emotional: ["Emotional connection", "recognizing what the other person needs"],
  longTerm: ["Long-term rhythm", "making everyday life fit together"],
};
function chartType(s: Scores, high: DimensionKey, low: DimensionKey, gap: number) {
  if (s[high] < 60) return types.parallel;
  if (gap < 12) return s.emotional >= 75 && s.conflict >= 70 ? types.haven : types.contrast;
  if (high === "attraction" && s.attraction < 75) return types.slow;
  if (high === "attraction" && low === "conflict" && s.conflict < 75) return types.magnetic;
  if (high === "attraction" && low === "longTerm") return types.fire;
  if (high === "attraction") return types.spark;
  if (high === "intimacy" && low === "communication") return types.almost;
  if (low === "longTerm") return types.parallel;
  if (low === "conflict" || low === "intimacy") return types.pull;
  if (high === "communication") return types.friends;
  if (high === "longTerm") return low === "attraction" ? types.slow : types.quiet;
  if (high === "emotional" && s.conflict >= 70) return types.haven;
  return high === "emotional" ? types.mirror : types.quiet;
}
export function chartReading(scores: Scores) {
  const sorted = (Object.keys(dimensions) as DimensionKey[]).sort((a, b) => scores[b] - scores[a]);
  const [high, runner] = sorted;
  const low = sorted[sorted.length - 1];
  const gap = scores[high] - scores[low];
  const contrast = gap >= 12;
  const other = contrast ? low : runner;
  const profile = chartType(scores, high, low, gap);
  const points = [high, other].map((key) => ({ key, label: dimensions[key][0], score: scores[key] }));
  const a = dimensions[high][1],
    b = dimensions[other][1];
  const insight = contrast
    ? `In this reading, ${a} may come more naturally than ${b}.`
    : `Your scores sit close together. Notice how ${a} goes hand in hand with ${b}.`;
  return { profile, contrast, points, insight, high, other };
}
