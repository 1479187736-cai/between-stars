import type { Topic } from "./topics";
import type { DimensionKey } from "./types";

export const sceneKeys = ["curious", "crush", "complicated", "together", "ex", "again"] as const;
export type Scene = (typeof sceneKeys)[number];
export function sceneOrDefault(value: unknown): Scene {
  return sceneKeys.find((key) => key === value) ?? "curious";
}
export const scenes: Record<
  Scene,
  {
    label: string;
    topic: Topic;
    focus: DimensionKey;
    question: string;
    insight: string;
    prompt: string;
    preview: string;
    actions: [string, string, string];
    cta: string;
  }
> = {
  curious: {
    label: "Just curious",
    topic: "attraction",
    focus: "attraction",
    question: "What comes naturally, and what takes practice?",
    insight: "Think about a recent moment when you felt in sync. What made that moment easy to repeat?",
    prompt: "Name one moment you felt understood.",
    preview: "Which part of that moment could you repeat?",
    actions: [
      "Describe the last time you felt understood.",
      "Name one difference you enjoy.",
      "Ask for one small change this week.",
    ],
    cta: "See where we click and clash",
  },
  crush: {
    label: "My crush",
    topic: "attraction",
    focus: "attraction",
    question: "What would a small first move look like?",
    insight: "A spark is something you feel, not proof of how they feel. Look for effort that goes both ways.",
    prompt: "Next time you talk, follow up on a detail they shared. Do they get curious about you, too?",
    preview:
      "Instead of rereading a reply, notice who starts the next conversation. One quiet day is not a verdict.",
    actions: [
      "Write down one thing they actually did and one thing you hope it meant.",
      "If it feels right, offer one specific, low-pressure invitation. Make it easy to decline.",
      "Notice whether they make room for you too. A clear no is an answer, not a puzzle.",
    ],
    cta: "Explore our chemistry",
  },
  complicated: {
    label: "It’s complicated",
    topic: "connection",
    focus: "communication",
    question: "Are you both calling this the same thing?",
    insight:
      "Try separating what feels intimate from what has actually been agreed. Those late-night calls might belong in only one column.",
    prompt: "Finish the sentence “I thought we had agreed to…” What words did you both actually use?",
    preview:
      "Pick one blurry expectation. Try asking, “When we make plans for the weekend, what can each of us count on?”",
    actions: [
      "Finish this privately: “I’m happy with this arrangement if…”",
      "Ask what staying in touch means to each of you on a busy week.",
      "Choose a date to check whether the current arrangement still works for you.",
    ],
    cta: "Compare closeness and expectations",
  },
  together: {
    label: "We’re together",
    topic: "future",
    focus: "longTerm",
    question: "What makes closeness last on an ordinary day?",
    insight:
      "Think of the last busy week. Which small gesture made a bigger difference than a grand plan would have?",
    prompt: "Think of a small task they took off your plate. Tell them exactly what that freed you up to do.",
    preview: "Compare your answers to “After a long day, would you rather talk first or have a little quiet?”",
    actions: [
      "Choose a ten-minute ritual that fits both schedules.",
      "Trade one example each of support that felt especially welcome.",
      "After a week, ask which part of the routine felt natural and which felt forced.",
    ],
    cta: "Explore our everyday rhythm",
  },
  ex: {
    label: "My ex",
    topic: "memories",
    focus: "emotional",
    question: "What do you miss about who you were together?",
    insight:
      "Missing an easy moment doesn’t mean the difficult parts have changed. You can keep what you learned without reopening contact.",
    prompt:
      "Write down a part of yourself that came alive back then. Where else could you make room for it this week?",
    preview:
      "Write down one thing you miss and one reason distance might still matter. You can hold both at once.",
    actions: [
      "Name the feeling you miss most. Write down one place outside this relationship where you have felt it too.",
      "Put a favorite memory beside one need that went unmet. Give both the same space on the page.",
      "Make a plan for the next moment you want to reach out: draft a note you don’t send, or call a trusted friend.",
    ],
    cta: "Explore what made it hard to let go",
  },
  again: {
    label: "On and off",
    topic: "conflict",
    focus: "conflict",
    question: "What changes after you make up?",
    insight:
      "Relief after a reunion can be powerful. Compare the next ordinary disagreement with the one before the break.",
    prompt: "Think of the last reunion. What was different a week later, after the relief had worn off?",
    preview:
      "Write down the first sign that the old pattern is starting. What would help you pause before repeating it?",
    actions: [
      "Map the last loop in three lines: what happened, how you reacted, what stayed unresolved.",
      "Decide which boundary you need even when things feel good again.",
      "Look for a change you can observe over time rather than a promise made in the heat of a reunion.",
    ],
    cta: "Look closer at the pattern",
  },
};
export function sceneForTopic(topic?: Topic): Scene {
  return topic === "memories"
    ? "ex"
    : topic === "conflict"
      ? "again"
      : topic === "future"
        ? "together"
        : topic === "connection"
          ? "complicated"
          : "curious";
}
