import { chartReading } from "./connection";
import type { Scene } from "./scenes";
import type { DimensionKey, ReportData, Scores } from "./types";

export function birthTimeNote({ a, b }: ReportData["timeKnown"]) {
  return a && b
    ? "We used both local birth times to calculate the planet positions and rising signs. Scores use the angles between planets."
    : "For an unknown birth time, we use local noon and check again at 00:00 and 23:59. If an angle falls out of range at any of these checks, we give it half weight.";
}

// A concrete moment for each of the 15 possible pairs. Score order is explained separately.
const moments: Record<string, string> = {
  "attraction-communication": "A joke keeps the conversation going until 2 a.m. What happens when someone asks, “Is this a date?”",
  "attraction-conflict": "Picture the first funny text after a tense moment. Did the joke clear the air, or did it give you both a way to skip the awkward part?",
  "attraction-emotional": "The message you hoped for finally lights up your phone. Ten minutes later, do you feel settled or are you already waiting for the next one?",
  "attraction-intimacy": "Imagine the flirting stops for a minute and one of you admits to feeling nervous. Is there room for that quieter moment too?",
  "attraction-longTerm": "Think of the jump from “We should do that sometime” to picking a day. Who makes space in an actual calendar?",
  "communication-conflict": "Picture a long explanation after a misunderstanding. By the end, could each person name what hurt the other?",
  "communication-emotional": "Someone says “I’m fine” in a very small voice. Would the next move be a question, a solution or a little quiet company?",
  "communication-intimacy": "Think of a story you can tell in perfect detail. Which part about how it felt would be hardest to add?",
  "communication-longTerm": "Imagine agreeing to spend more time together. Does that mean a standing Friday plan or a quick call on the way home?",
  "conflict-emotional": "The apology arrives and the conversation ends. What would help your body relax enough to believe the tension has passed?",
  "conflict-intimacy": "Imagine that something shared in confidence comes up in an argument. What would make it feel safe to open up again?",
  "conflict-longTerm": "Picture a plan being cancelled twice. After the apology, who takes responsibility for finding a new time?",
  "emotional-intimacy": "Think about being the person who always listens. How easy would it be to switch places and ask for comfort yourself?",
  "emotional-longTerm": "A hard day can call for a thoughtful message or someone taking dinner off your plate. Which would actually make tonight easier?",
  "intimacy-longTerm": "Picture a very honest Sunday night conversation. What small thing on Monday would tell you it mattered?",
};

const memories: Record<DimensionKey, string> = {
  attraction: "A song from an early date can bring back the excitement in seconds. What else was true about that week?",
  communication: "Think of the person you used to tell first when something funny happened. What made those conversations feel like yours?",
  intimacy: "A private joke can come back in the middle of an ordinary day. What part of being known that well do you miss?",
  conflict: "Think of the first calm moment after a disagreement. What had actually changed by the following morning?",
  emotional: "Remember a hard day when you felt understood. What did they do that gave you room to breathe?",
  longTerm: "An empty spot in your calendar can make a memory feel especially vivid. Which part of that routine mattered most?",
};

const questions: Record<Scene, Record<DimensionKey, string>> = {
  curious: {
    attraction: "What makes you want another hour together?",
    communication: "How do you check that you heard the same thing?",
    intimacy: "When does it feel safe to say the tender part?",
    conflict: "What helps you reconnect after a misstep?",
    emotional: "How do you recognize each other’s kind of care?",
    longTerm: "Can a good moment become a habit?",
  },
  crush: {
    attraction: "What would a low-pressure date look like?",
    communication: "How could you ask without guessing?",
    intimacy: "How much is comfortable to share this early?",
    conflict: "What if the first move feels awkward?",
    emotional: "How can you tell curiosity from reassurance-seeking?",
    longTerm: "Will a good conversation turn into a plan?",
  },
  complicated: {
    attraction: "What do you want beyond the flirting?",
    communication: "What does “casual” mean to each of you?",
    intimacy: "Does sharing secrets mean you want the same thing?",
    conflict: "What keeps getting skipped when you reconnect?",
    emotional: "How much support can you count on?",
    longTerm: "What can you count on next weekend?",
  },
  together: {
    attraction: "What would make an ordinary night feel like a date?",
    communication: "What gets lost in the daily handoff?",
    intimacy: "Where could you make room for a harder truth?",
    conflict: "What makes an apology stick tomorrow?",
    emotional: "What kind of care lands after a long day?",
    longTerm: "Which small routine could you both keep?",
  },
  ex: {
    attraction: "Which part of the spark was yours?",
    communication: "What did you wish you could say freely?",
    intimacy: "What made you feel known back then?",
    conflict: "What still feels unfinished after the last fight?",
    emotional: "What comfort are you missing today?",
    longTerm: "Which part of the routine do you want back?",
  },
  again: {
    attraction: "What stays when the reunion rush fades?",
    communication: "What would a clearer agreement sound like?",
    intimacy: "How much trust has actually been rebuilt?",
    conflict: "How could the next disagreement end differently?",
    emotional: "How does the week after a reunion feel?",
    longTerm: "What would count as lasting change?",
  },
};

const answers: Record<Scene, Record<DimensionKey, string>> = {
  curious: {
    attraction: "Look at the part of a goodbye you keep stretching out. The story you start at the door is a clue to what draws you back.",
    communication: "Try repeating the plan in your own words. A mismatch between ‘tonight’ and ‘after work’ is much easier to catch while you’re still talking.",
    intimacy: "Start with a small truth. A gentle follow-up and the freedom to leave it there are good reasons to share more later.",
    conflict: "A small repair starts when someone names the awkward moment and makes room for the other person’s experience of it.",
    emotional: "Notice what each of you does first on a rough day. Offering a ride and asking a thoughtful question can both be ways of showing up.",
    longTerm: "Pick a moment you both enjoyed and give it a place in next week’s calendar. See how easy it is for both of you to keep it.",
  },
  crush: {
    attraction: "Choose something short that you’d enjoy anyway. Calling it a date gives them a clear choice and leaves you with less to decode.",
    communication: "Ask about one specific moment while it’s still fresh. Give them time to answer and take their words at face value.",
    intimacy: "Share something you’d feel fine about tomorrow, even if the conversation stays friendly. You can always go deeper another day.",
    conflict: "A nervous pause is easy to misread. One clear invitation gives them room to answer. If they decline or stay silent, leave it there.",
    emotional: "Before you send a text, imagine they’ll reply tomorrow. If the question still interests you, you probably want to know more about them.",
    longTerm: "Suggest one time and place. If they’re busy, an alternative they offer tells you more about follow-through than a dozen enthusiastic replies.",
  },
  complicated: {
    attraction: "Picture the morning after a great night together. The next thing you hope happens can tell you what you want from this connection.",
    communication: "Ask what a normal week looks like. Two people can both say ‘casual’ while picturing very different amounts of contact.",
    intimacy: "A late-night confession can feel deeply intimate. You still need a separate conversation about what each of you wants in daylight.",
    conflict: "Look at the last time the flirting started up again. The question that went unanswered just before that is a good place to begin.",
    emotional: "Think of the last hard day you had. The care they offered and what you felt comfortable asking for are two clues to your expectations.",
    longTerm: "Agree on a time to confirm the plan. If that time passes without a decision, you can make your own plans for the weekend.",
  },
  together: {
    attraction: "Let one of you bring a small surprise to something familiar. Even choosing music for a walk can give you something new to learn about each other.",
    communication: "When a whole day gets reduced to errands, the moment someone wanted to tell you about can disappear. Ask about it before sorting out tomorrow.",
    intimacy: "Choose a quiet time with room to pause. Asking if they have space to listen makes it easier to say the first honest sentence.",
    conflict: "Name the part you can change. If you were late without a word, the repair might be a message before they have to ask next time.",
    emotional: "A long day can leave one person wanting company and the other wanting one less task. Give them a choice while you still have energy to help.",
    longTerm: "Start with ten minutes that fit a busy week. A routine you can keep on a tired Sunday has a better chance of lasting.",
  },
  ex: {
    attraction: "Think of a time you felt especially alive with them. The nerve to dance first or tell a bolder joke was yours. You can take it with you.",
    communication: "Find the sentence you rehearsed before an important conversation. The words you kept cutting out may point to a need you still have.",
    intimacy: "A tiny detail they remembered may be what you miss most. Name what it meant to be noticed in that particular way.",
    conflict: "A conversation can feel unfinished when the hurt never got a name. You can put it into words privately, even if an apology never comes.",
    emotional: "Notice when you reach for your phone. If it’s just after a hard day, you may be missing the relief of having someone listen.",
    longTerm: "You may miss having a place to be on a quiet Sunday. Try giving that hour a new ritual of your own, starting this week.",
  },
  again: {
    attraction: "Picture a quiet afternoon three weeks from now. What you’d still enjoy doing together is a clue to what lasts beyond the reunion.",
    communication: "Give ‘we’ll do better’ a time and an action. Each of you should be able to describe what will happen the next time plans change.",
    intimacy: "Start with one small boundary. How it’s respected over several ordinary days can help you decide how much to share next.",
    conflict: "Choose a way to pause and a time to return. The first sign of change is whether you both come back to the subject when you said you would.",
    emotional: "Check in with yourself a week later. Notice whether you feel free to bring up a small concern or find yourself protecting the reunion.",
    longTerm: "Pick one promise you can observe over two weeks. Look at what happens on a busy day when keeping it takes extra effort.",
  },
};

const words: Record<Scene, Record<DimensionKey, string>> = {
  curious: {
    attraction: "What’s one moment with me you’d happily replay?",
    communication: "Can I tell you what I heard and see if I got it right?",
    intimacy: "Is there something you wish I asked about more often?",
    conflict: "When we get our wires crossed, would you like space or a quick check-in?",
    emotional: "When you’ve had a rough day, what’s one small thing that helps?",
    longTerm: "What’s one ordinary thing you’d like us to do more often?",
  },
  crush: {
    attraction: "I like talking with you. Would you be up for coffee as a date?",
    communication: "I couldn’t tell if you meant that as a date. Did you?",
    intimacy: "I’m a little shy at first. Would you be up for a walk somewhere quiet?",
    conflict: "I got a little nervous there. Want to try coffee sometime? It’s okay if you’d rather pass.",
    emotional: "I had fun talking yesterday. What was your favorite part of the night?",
    longTerm: "I’m free Saturday afternoon. Would you like to try that café together?",
  },
  complicated: {
    attraction: "I like the flirting. Are you interested in dating too?",
    communication: "When you say casual, what would that look like in a normal week?",
    intimacy: "I feel close to you when we talk like this. How do you see us?",
    conflict: "I’m glad we’re talking again. Can we finish what we started yesterday?",
    emotional: "When one of us is having a bad day, what feels reasonable to ask for?",
    longTerm: "Could we decide by Thursday whether we’re seeing each other this weekend?",
  },
  together: {
    attraction: "Want to pick a song each and go for a walk after dinner?",
    communication: "Before we talk logistics, what was the best bit of your day?",
    intimacy: "There’s something I’ve been holding back. Is now a good time to listen?",
    conflict: "I’m sorry for my part in that. What could I do differently next time?",
    emotional: "Would it help more if I listened or took care of dinner?",
    longTerm: "Could we keep Sunday breakfast free for just us this week?",
  },
  ex: {
    attraction: "I miss the version of me who felt ___. I can make room for that feeling by ___.",
    communication: "The sentence I kept editing was ___. On this page I can say it plainly.",
    intimacy: "I felt known when ___. The part I want to keep for myself is ___.",
    conflict: "What I still wish had been acknowledged is ___. My boundary now is ___.",
    emotional: "What I need tonight is ___. One way I can give myself some of that is ___.",
    longTerm: "The hardest hour of the week is ___. This week I’ll fill it with ___.",
  },
  again: {
    attraction: "What would we still want to do together on a completely ordinary day?",
    communication: "What exactly are we agreeing to try this time?",
    intimacy: "I’d like to take this slowly. Can we check in before taking the next step?",
    conflict: "If we need a break, can we agree on a time to come back to the conversation?",
    emotional: "Can we check in next week about how this feels once things settle?",
    longTerm: "Which one promise can we actually keep over the next two weeks?",
  },
};

export function readingCopy(scores: Scores, scene: Scene) {
  const { high, other, contrast, points } = chartReading(scores);
  const focus = scene === "ex" ? high : other;
  const moment = scene === "ex" ? memories[high] : moments[[high, other].sort().join("-")];
  const [first, second] = points.map(point => point.label.toLowerCase());
  const bridge = contrast
    ? `Your charts put ${first} (${scores[high]}) ahead of ${second} (${scores[other]}).`
    : `Your scores are close. Start with ${first} (${scores[high]}) and ${second} (${scores[other]}).`;
  return {
    moment,
    bridge,
    questionBasis: scene === "ex"
      ? `This journal prompt draws on your highest scoring theme, ${first}, to explore what you miss.`
      : `We used ${second}, ${contrast ? "your lowest scoring theme" : "the second of your two leading themes"}, to choose a question for your situation.`,
    question: questions[scene][focus],
    answer: answers[scene][focus],
    words: words[scene][focus],
  };
}
