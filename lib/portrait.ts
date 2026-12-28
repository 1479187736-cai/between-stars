import { Body, Ecliptic, GeoVector } from "astronomy-engine";
import { solarSign } from "./birthday-reading";
import { birthMoon, type BirthMoon } from "./moon";
import { signs } from "./zodiac";

// The order follows the tropical zodiac in zodiac.ts.
const portraits = [
  {
    title: "The First Spark",
    line: "You’re the one who makes the group chat’s imaginary plans happen.",
    hidden: "You might send the first text so often that nobody thinks to invite you. Being the brave one can hide how much you’d love to be asked.",
    practice: "Tell a friend, “I’d love to see you this weekend. Will you pick the plan this time?”",
  },
  {
    title: "The Steady Hand",
    line: "You make people feel at home before they’ve even taken off their coat.",
    hidden: "You know the small routines that make a place feel safe. Sometimes you keep a routine long after you’ve stopped enjoying it because you know exactly how it goes.",
    practice: "Pick one regular plan this week and ask yourself whether you’d say yes if you were invited for the first time.",
  },
  {
    title: "The Story Collector",
    line: "A five-minute conversation with you can turn into a whole new way of seeing things.",
    hidden: "You can turn a bad day into a funny story on the way home. By the time everyone laughs, they may have missed how much it actually hurt.",
    practice: "Before the punchline, give a friend one honest sentence about what happened. Leave room for their reply.",
  },
  {
    title: "The Memory Keeper",
    line: "You remember the little things people thought nobody noticed.",
    hidden: "You remember the date of a friend’s big meeting and text them before it starts. When your own big day passes quietly, it can feel awkward to admit you wanted the same.",
    practice: "Put one important date into words. Try “Tomorrow’s a big day for me. Could you check in after lunch?”",
  },
  {
    title: "The Spotlight Giver",
    line: "You know how to turn someone’s tiny win into a real occasion.",
    hidden: "You can be generous with applause and oddly shy about asking for it. You might share good news as a joke to soften the risk of a small response.",
    practice: "Send someone the good news exactly as you’d like it to be celebrated. Start with “I’m proud of this.”",
  },
  {
    title: "The Quiet Architect",
    line: "You spot the one small change that makes a hard day easier.",
    hidden: "You may fix the typo, find the train and bring the charger before anyone asks. It’s easy to overlook how much attention that takes, especially when it’s your own.",
    practice: "Leave one low-stakes task at good enough today. Spend the ten minutes you saved on something just for you.",
  },
  {
    title: "The Bridge Builder",
    line: "You find the words that let two very different people hear each other.",
    hidden: "You can sense which answer will keep everyone comfortable. After a few rounds of “I’m easy,” you may need a minute to remember what you wanted in the first place.",
    practice: "At the next small decision, give your preference first. “I’d love to sit outside” is enough.",
  },
  {
    title: "The Deep Diver",
    line: "You notice the pause just before someone says they’re fine.",
    hidden: "You can listen closely while giving very little away. By waiting for someone to earn a bigger truth, you might skip the tiny disclosures that build trust.",
    practice: "Share one detail you’d usually keep to yourself with someone you trust. Notice what they do with it.",
  },
  {
    title: "The Horizon Chaser",
    line: "You can make a familiar street feel like the start of an adventure.",
    hidden: "A new idea can give you instant energy. Sometimes the urge to start over arrives just as a project gets personal enough for criticism to sting.",
    practice: "Before switching projects, show one unfinished piece to someone kind. Ask what made them curious.",
  },
  {
    title: "The Anchor",
    line: "When you promise to show up, people can stop worrying about that part.",
    hidden: "Your calm can make a difficult week look effortless. People who trust you to handle things may have no idea which part you’d happily hand over.",
    practice: "Pass on one clearly defined task today. Let the other person choose how they’ll do it.",
  },
  {
    title: "The Original Thinker",
    line: "You ask the question that makes everyone reconsider an old rule.",
    hidden: "You can explain a feeling from five different angles. Getting curious about it may give you some distance when what you want is a little company.",
    practice: "Try a request before the explanation. “Could you keep me company for a bit?” is a complete thought.",
  },
  {
    title: "The Mood Reader",
    line: "You seem to know just which song a moment needs.",
    hidden: "You pick up a room’s mood so quickly that it can follow you home. Sometimes it takes a quiet walk to remember how you felt when you arrived.",
    practice: "Check in before and after your next social plan. Name one feeling you brought in and one you picked up there.",
  },
];

const rhythms: Record<BirthMoon["phase"], [string, string]> = {
  "New moon": ["Privacy to begin", "You might need a little time with a new wish before questions make it feel like a commitment. Write down one thing you want while it still belongs just to you."],
  "Waxing crescent": ["A small sign of progress", "An early setback can feel bigger than it is. Pick a step you can see, like a rough paragraph on a blank page, and let that be enough for today."],
  "First quarter": ["A choice you get to make", "When you’re stuck waiting for someone else, restlessness can take over. Name one decision that’s still yours and make it before checking your messages again."],
  "Waxing gibbous": ["Permission to pause", "When something matters, you may rehearse it until the rehearsal becomes the stressful part. Set a stopping time and decide what you’ll do afterwards."],
  "Full moon": ["A witness to the feeling", "Some moments only feel real once you’ve said them out loud. Ask a friend for five minutes to tell the whole story before they offer ideas."],
  "Waning gibbous": ["Time to make meaning", "After a big moment you may need to talk through what changed. Record a short voice note to your future self about one thing you’d do again."],
  "Last quarter": ["Room to change your mind", "You might stay loyal to a decision you made on a very different day. Revisit one old promise and decide what you can honestly offer now."],
  "Waning crescent": ["Quiet after a full day", "You may need a little unclaimed time between people and sleep. Leave the last ten minutes of tonight free of messages and see what comes up."],
};

const affection = [
  ["A clear invitation", "You may show interest by making the first move. Ask for the kind of directness you give. Try “I’d love to know when you want to see me again.”"],
  ["Something you can count on", "A favorite snack left on your desk might stay with you longer than a grand gesture. Tell someone which small ritual makes you feel close."],
  ["A conversation that keeps going", "You might send a link as a way of saying “I thought of you.” Add the reason you chose it so the affection comes through too."],
  ["A place to be soft", "You may feel closest when someone remembers what worried you yesterday. Share one small worry while it’s still fresh enough to ask for company."],
  ["Feeling openly appreciated", "You might light up when someone celebrates you in front of friends. Describe the last compliment you kept thinking about and why it meant so much."],
  ["Care in the details", "Running an errand for someone may feel like a love letter to you. Ask which task would make their day easier before taking one on."],
  ["Decisions made together", "You may feel cared for when someone checks how a plan feels to you. Offer two choices you’d genuinely enjoy and invite them to pick."],
  ["Honesty in private", "A quiet admission may feel more intimate than an elaborate date. Try telling someone what you almost said last time and let them answer at their own pace."],
  ["Space to be curious", "You may feel close when you’re learning something side by side. Invite someone to try a thing you’re both likely to be bad at."],
  ["Follow-through", "Having a real date on the calendar can help you relax into a connection. Ask to choose a time together before the conversation ends."],
  ["Being understood in detail", "You may feel especially seen when someone gets excited about your niche interests. Share a tiny obsession and ask about one of theirs."],
  ["A shared little world", "A song or a private joke might carry a lot of feeling for you. Say what the memory means out loud so the other person can meet you there."],
];

function venusAt(time: number) {
  const position = GeoVector(Body.Venus, new Date(time), true);
  return Math.floor(Ecliptic(position).elon / 30);
}

export function personalReading(date: string) {
  const sun = solarSign(date);
  const moon = birthMoon(date);
  const noon = Date.parse(date + "T12:00:00Z");
  const venus = venusAt(noon);
  // A local birth date can span UTC+14 through UTC−12.
  const uncertainVenus = venusAt(noon - 26 * 3600000) !== venusAt(noon + 24 * 3600000);
  const core = portraits[sun.index];
  const [need, reset] = rhythms[moon.phase];
  const [love, gesture] = affection[venus];
  const venusSign = signs[venus][0];
  return {
    core, sun, moon, venusSign, uncertainVenus,
    hue: [0, 102, 213, 285][sun.index % 4],
    chapters: [
      { name: "Hidden side", source: sun.name + " Sun", title: "What people might miss", text: core.hidden },
      { name: "Emotional needs", source: moon.phase, title: need, text: reset },
      { name: "Love style", source: "Venus in " + venusSign, title: love, text: gesture },
    ],
  };
}
