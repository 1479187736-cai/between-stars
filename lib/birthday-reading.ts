import type { Topic } from "./topics";

const signs = [
  ["Aries", "making the first move"], ["Taurus", "making everyday moments feel safe"],
  ["Gemini", "finding something new to talk about"], ["Cancer", "remembering the details that matter"],
  ["Leo", "making someone feel chosen"], ["Virgo", "noticing what would make a hard day easier"],
  ["Libra", "making room for both points of view"], ["Scorpio", "asking the question behind the question"],
  ["Sagittarius", "turning an ordinary day into an adventure"], ["Capricorn", "following through on a promise"],
  ["Aquarius", "seeing a familiar problem from a new angle"], ["Pisces", "sensing a mood before anyone speaks"],
] as const;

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
    title: "The comfort of being recognized",
    attraction: "You can skip the long explanation. A look across the room may be enough for both of you to know exactly what just happened.",
    conflict: "When you both need the same kind of reassurance, each of you may wait for the other to offer it first.",
    memories: "You might miss the relief of being understood halfway through a sentence. Which part of that ease can you make space for again?",
    connection: "An ordinary habit you share can feel surprisingly intimate. Ask which tiny routine makes the other feel most at home.",
    future: "Leave space for a different answer. Try picking your ideal weekend separately before you compare plans.",
  },
  {
    title: "A little out of step, in the best way",
    attraction: "One of you might have the whole evening planned while the other finds the little place you end up talking about for weeks.",
    conflict: "An invitation to improvise may land as a last-minute change of plans. Check what has already been counted on.",
    memories: "The moments you remember may be the small detours you rarely take on your own. Try one just for yourself.",
    connection: "Notice the small adjustments you make for each other, like a slower walk or an earlier call. They can be a quiet form of care.",
    future: "Agree on one part of the plan in advance and leave the rest open. Each person gets a little of their preferred pace.",
  },
  {
    title: "An easy invitation to play",
    attraction: "A throwaway joke can turn into a private language. What starts as friendship may feel different the moment you catch yourself saving a story for them.",
    conflict: "Humor can rescue a tense moment so quickly that the question underneath gets lost. Come back to it after the laugh.",
    memories: "There may still be a moment when you reach for your phone to tell them a joke. Notice what you wanted to share before deciding what to do.",
    connection: "You may open up more while doing something together. A walk or a shared recipe can make an honest question feel easier.",
    future: "Keep making specific invitations. Pick a day for that thing you both keep saying would be fun.",
  },
  {
    title: "A spark that pushes back",
    attraction: "A friendly challenge might stay with you long after the conversation ends. Something about the way they disagree makes you want another hour together.",
    conflict: "One of you wants to talk it out right now. The other needs a quiet hour. Silence can feel like rejection and another message like pressure.",
    memories: "An unfinished conversation can keep replaying. Try writing down the answer you hoped to hear before you read the old messages again.",
    connection: "Letting someone see you change your mind can feel unusually vulnerable here. Name one thing they helped you see differently.",
    future: "When you take a break from a hard conversation, choose a time to come back. It gives space a clear ending.",
  },
  {
    title: "The ease of an old friend",
    attraction: "You sit down for a quick coffee and look up to find the place closing. Your natural rhythms may make time together feel unusually effortless.",
    conflict: "When things usually feel easy, a small disagreement can seem bigger than it is. Say what bothered you while it is still small.",
    memories: "You may miss the ordinary, unplanned hours most. What part of those days left you feeling like yourself?",
    connection: "Comfortable silence can be its own kind of closeness. Tell them about a quiet moment you still remember.",
    future: "Ease makes it tempting to repeat the same date. Take turns introducing something the other has never tried.",
  },
  {
    title: "Two different ways to say I care",
    attraction: "One of you brings a story, the other asks the one question nobody else thought to ask. Their perspective can make a familiar part of you feel new.",
    conflict: "One person offers a solution while the other waits for a little sympathy. Both can leave that conversation feeling unheard.",
    memories: "You may be remembering how it felt to see yourself through their eyes. Which discovery about yourself still belongs to you?",
    connection: "A practical favor and a long voice note can carry the same affection. Ask which gesture the other remembers most.",
    future: "Before jumping in to help, ask whether they want company, advice or a hand with something specific.",
  },
  {
    title: "The pull of a different perspective",
    attraction: "They may do with ease what takes you a deep breath. Watching them go first can bring out a side of you that usually stays quiet.",
    conflict: "You can slip into familiar roles, with one always pushing for change and the other always defending the plan. Try swapping sides for a minute.",
    memories: "You might miss who you felt able to be around them. Which part of that version of you could you bring into this week?",
    connection: "Trust can grow when you let the other person take the lead in an area you usually handle alone.",
    future: "Rotate who gets to decide the next plan. Notice how it feels to carry a different part of the relationship.",
  },
];

export function birthdayReading(first: string, second: string, topic: Topic) {
  const a = solarSign(first);
  const b = solarSign(second);
  const distance = Math.abs(a.index - b.index);
  const pair = pairs[Math.min(distance, 12 - distance)];
  const secondary = topic === "conflict" ? "attraction" : "conflict";
  return {
    a: a.name, b: b.name, uncertain: a.uncertain || b.uncertain,
    instincts: a.index === b.index ? `You may both show care by ${a.instinct}.`
      : `For ${a.name}, care can look like ${a.instinct}. For ${b.name}, it may mean ${b.instinct}.`,
    title: pair.title, lead: pair[topic], secondary, contrast: pair[secondary],
  };
}
