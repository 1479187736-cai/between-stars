// Three prompts per preference. A majority on each axis gives one of eight portraits.
export const questions = [
  { prompt: "You have a crush. How do they find out?", choices: ["I save them a seat every time.", "I ask them out, even if my voice shakes."], axis: "direct" },
  { prompt: "It’s your first free Sunday together in weeks. What sounds good?", choices: ["Pick a train and see where it goes.", "Our favorite breakfast spot, the usual table."], axis: "steady" },
  { prompt: "They text “Rough day.” What’s your first instinct?", choices: ["Call and let them tell me everything.", "Get dinner sorted so they can switch off."], axis: "practical" },
  { prompt: "Which keepsake would you treasure?", choices: ["A photo from the same place, every year.", "A ticket from a trip we decided on that morning."], axis: "steady", reversed: true },
  { prompt: "Something feels off between you. Where do you start?", choices: ["Say what I noticed and ask about it.", "Make time for a quiet walk and ease into it."], axis: "direct", reversed: true },
  { prompt: "Your person has a big interview tomorrow. What do you offer?", choices: ["A practice run with some tricky questions.", "A voice note about why I believe in them."], axis: "practical", reversed: true },
  { prompt: "You’ve been apart for a week. What do you send?", choices: ["A song that captures the feeling.", "A very straightforward “I miss you.”"], axis: "direct" },
  { prompt: "You want to say thank you. How do you do it?", choices: ["Write down what their kindness meant to me.", "Take something off their plate this week."], axis: "practical" },
  { prompt: "What makes you feel closest to someone?", choices: ["Discovering a side of them I’ve never seen.", "A little ritual that only we understand."], axis: "steady" },
] as const;

const portraits = [
  ["The Cosmic Dreamer", "You leave clues in songs and photographs. You feel close when someone steps into your imagination and adds a detail you would never have thought of.", "Tell them why you sent the song. A small explanation can feel more intimate than the perfect lyric.", "#471b5594"],
  ["The Wandering Lover", "You find the other person’s favorite pastry in a city you barely know. Your affection is inventive, often practical and easiest to spot on an unplanned day.", "Pick the next time you’ll see each other before you say goodbye. Give anticipation somewhere to land.", "#6e362b94"],
  ["The Moonlit Romantic", "You remember the weather on the day you met. Familiar rituals give you a private language for feelings that can be hard to say out loud.", "Tell them which tiny tradition you look forward to most and ask which one they would keep.", "#252763a0"],
  ["The Silent Devotee", "Your attention has a long memory. You notice the empty tea tin and replace it before anyone asks. Reliability is one of your most personal gestures.", "Let someone return the favor. Name one small thing that would make tomorrow easier for you.", "#163837a0"],
  ["The Magnetic Soul", "You name the spark while the moment is still happening. Your curiosity gives other people permission to say something surprising, too.", "After a bold question, leave a little extra silence. Some answers take a moment to surface.", "#72134194"],
  ["The Trailblazer", "You turn “someday” into “how about Friday?” You make affection tangible by finding a way for the two of you to do something new.", "Before you make the booking, ask which part of the adventure they want to plan.", "#76352794"],
  ["The Deep Feeler", "You want the real answer to “how was your day?” You build trust by asking again tomorrow and remembering where the story left off.", "Ask if now is a good time for a deeper conversation. Agree on a time if you both need a breather.", "#122e57aa"],
  ["The Gentle Flame", "You say what you mean and follow through. The person you love can often find evidence of last night’s conversation in this morning’s plans.", "When someone shares a worry, offer a listening ear before you put your plan into motion.", "#61223699"],
] as const;

export function portrait(answers: number[]) {
  const votes = { direct: 0, steady: 0, practical: 0 };
  questions.forEach((q, i) => {
    votes[q.axis] += "reversed" in q ? 1 - answers[i] : answers[i];
  });
  const index = (votes.direct >= 2 ? 4 : 0) + (votes.steady >= 2 ? 2 : 0) + (votes.practical >= 2 ? 1 : 0);
  const [title, description, advice, tint] = portraits[index];
  const traits = [votes.direct >= 2 ? "Direct" : "Subtle", votes.steady >= 2 ? "Steady" : "Spontaneous", votes.practical >= 2 ? "Practical" : "Expressive"];
  const breakdown = (Object.keys(votes) as (keyof typeof votes)[]).map((axis, i) => ({
    trait: traits[i],
    count: Math.max(votes[axis], 3 - votes[axis]),
    examples: questions.flatMap((question, index) => {
      const vote = "reversed" in question ? 1 - answers[index] : answers[index];
      return question.axis === axis && (vote === 1) === (votes[axis] >= 2) ? [question.choices[answers[index]]] : [];
    }),
  }));
  return { title, description, advice, tint, traits: traits.join(" · "), breakdown };
}
