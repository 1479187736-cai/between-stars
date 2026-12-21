import type { Topic } from "./topics";

import { pairSlug, signs } from "./zodiac";
import { stories } from "./pair-stories";

// Approximate tropical solar longitude at noon UTC. The missing time and
// time zone can put the Sun on the other side of a sign boundary.
export function solarSign(date: string) {
  const days = (Date.parse(date + "T12:00:00Z") - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const anomaly = (357.529 + 0.98560028 * days) * Math.PI / 180;
  const mean = 280.459 + 0.98564736 * days;
  const degrees = (mean + 1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly)) % 360;
  const longitude = (degrees + 360) % 360;
  const index = Math.floor(longitude / 30);
  const [name, instinct] = signs[index];
  return { name, instinct, index, uncertain: Math.abs(longitude % 30 - 15) > 13.7 };
}

// Shortest distance between signs, from the same sign to opposite signs.
const pairs = [
  {
    repair: "Start with the reassurance you’d like to hear. Try “I’m still here. Can we take this one thing at a time?”",
    conflict: "When you both need the same kind of reassurance, each of you may wait for the other to offer it first.",
    memories: "You might miss the relief of being understood halfway through a sentence. Which part of that ease can you make space for again?",
    connection: "An ordinary habit you share can feel surprisingly intimate. Ask which tiny routine makes the other feel most at home.",
    future: "Leave space for a different answer. Try picking your ideal weekend separately before you compare plans.",
  },
  {
    repair: "Ask which part of the plan mattered most. Agree on that part before you change anything else.",
    conflict: "An invitation to improvise may land as a last-minute change of plans. Check what has already been counted on.",
    memories: "The moments you remember may be the small detours you rarely take on your own. Try one just for yourself.",
    connection: "Notice the small adjustments you make for each other, like a slower walk or an earlier call. They can be a quiet form of care.",
    future: "Agree on one part of the plan in advance and leave the rest open. Each person gets a little of their preferred pace.",
  },
  {
    repair: "Try “I love that you can make me laugh. Can we come back to what hurt for a minute?”",
    conflict: "Humor can rescue a tense moment so quickly that the question underneath gets lost. Come back to it after the laugh.",
    memories: "There may still be a moment when you reach for your phone to tell them a joke. Notice what you wanted to share before deciding what to do.",
    connection: "You may open up more while doing something together. A walk or a shared recipe can make an honest question feel easier.",
    future: "Keep making specific invitations. Pick a day for that thing you both keep saying would be fun.",
  },
  {
    repair: "Choose a time to pick up the conversation again. Let the person who asked for a pause make the first call.",
    conflict: "One of you wants to talk it out right now. The other needs a quiet hour. Silence can feel like rejection and another message like pressure.",
    memories: "An unfinished conversation can keep replaying. Try writing down the answer you hoped to hear before you read the old messages again.",
    connection: "Letting someone see you change your mind can feel unusually vulnerable here. Name one thing they helped you see differently.",
    future: "When you take a break from a hard conversation, choose a time to come back. It gives space a clear ending.",
  },
  {
    repair: "Name the small moment that bothered you, then ask what it felt like from their side.",
    conflict: "When things usually feel easy, a small disagreement can seem bigger than it is. Say what bothered you while it is still small.",
    memories: "You may miss the ordinary, unplanned hours most. What part of those days left you feeling like yourself?",
    connection: "Comfortable silence can be its own kind of closeness. Tell them about a quiet moment you still remember.",
    future: "Ease makes it tempting to repeat the same date. Take turns introducing something the other has never tried.",
  },
  {
    repair: "Try asking “Would you like me to listen, help you decide, or do something with you?”",
    conflict: "One person offers a solution while the other waits for a little sympathy. Both can leave that conversation feeling unheard.",
    memories: "You may be remembering how it felt to see yourself through their eyes. Which discovery about yourself still belongs to you?",
    connection: "A practical favor and a long voice note can carry the same affection. Ask which gesture the other remembers most.",
    future: "Before jumping in to help, ask whether they want company, advice or a hand with something specific.",
  },
  {
    repair: "Give each other a minute to make the strongest case for the other person’s idea. Ask what you missed.",
    conflict: "You can slip into familiar roles, with one always pushing for change and the other always defending the plan. Try swapping sides for a minute.",
    memories: "You might miss who you felt able to be around them. Which part of that version of you could you bring into this week?",
    connection: "Trust can grow when you let the other person take the lead in an area you usually handle alone.",
    future: "Rotate who gets to decide the next plan. Notice how it feels to carry a different part of the relationship.",
  },
];

export function birthdayReading(first: string, second: string, topic: Topic) {
  const a = solarSign(first);
  const b = solarSign(second);
  return signReading(a.index, b.index, topic, a.uncertain || b.uncertain);
}

export function signReading(first: number, second: number, topic: Topic, uncertain = false) {
  const story = stories[pairSlug(first, second)];
  const [a, b] = [first, second].map(index => ({ index, name: signs[index][0], instinct: signs[index][1] }));
  const distance = Math.abs(a.index - b.index);
  const pair = pairs[Math.min(distance, 12 - distance)];
  const conflict = topic === "conflict";
  return {
    ...story,
    a: a.name, b: b.name, uncertain,
    instincts: a.index === b.index ? `You may both show care by ${a.instinct}.`
      : `For ${a.name}, care can look like ${a.instinct}. For ${b.name}, it may mean ${b.instinct}.`,
    lead: topic === "attraction" ? story.scene : pair[topic],
    contrast: conflict ? story.scene : pair.conflict,
    practice: conflict ? pair.repair : story.practice,
  };
}
