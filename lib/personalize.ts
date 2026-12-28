import { birthdayType, chartReading } from "./connection";
import { band } from "./interpretation";
import { readingCopy } from "./reading-copy";
import { scenes, type Scene } from "./scenes";
import type { DimensionKey, ReportData } from "./types";

type Advice = Record<DimensionKey, Record<ReturnType<typeof band>, string>>;
const solo: Advice = {
  emotional: {
    low: "Write down the comfort you kept waiting for. What could help you feel supported tonight?",
    mid: "Compare a day you felt understood with a day you felt alone. What made the difference?",
    high: "Recall a moment when you felt completely understood. Find one other place where you can be that open.",
  },
  communication: {
    low: "Split one difficult exchange into two columns. What did you hear, and what did you infer?",
    mid: "Write the thought you used to soften to keep the peace. Try reading it back to yourself in plain words.",
    high: "Name a subject you loved talking about together. Give it a home in a book, a class or a conversation with a friend.",
  },
  intimacy: {
    low: "Recall a time you shared more than felt comfortable. Name a limit you would want respected now.",
    mid: "Think of one subject you could share freely and one you held back. What did you need before saying more?",
    high: "List the conditions that made it safe to be known. Circle one you can create for yourself now.",
  },
  attraction: {
    low: "Name what kept you there on days when the spark was quiet. Is it still something you want?",
    mid: "Notice which memories make the pull stronger. What was happening in your life just before they came up?",
    high: "Describe what you loved about yourself when you felt desired. Choose one way to express it on your own.",
  },
  conflict: {
    low: "Describe the repair you needed after a recurring argument. What boundary would have protected you?",
    mid: "Look back at one apology. Write down what changed the next day and what happened again.",
    high: "Remember a repair that felt genuine. Keep one skill you brought to that conversation.",
  },
  longTerm: {
    low: "Picture a week free of an old compromise. What space has opened up for you?",
    mid: "Separate the routine you miss from the future you imagined. Which part could you rebuild this month?",
    high: "Reclaim one ordinary ritual you loved. Try it in a different place or at a new time of day.",
  },
};

const crush: Advice = {
  emotional: {
    low: "If you’re checking your phone for reassurance, pause and name what you need before opening the chat again.",
    mid: "Notice how you feel after two different conversations. Which one left you more at ease?",
    high: "Notice whether the easy feeling goes both ways. Is there space for your stories as well as theirs?",
  },
  communication: {
    low: "Replace one hint with a clear invitation. Give them room to decline and let their answer stand.",
    mid: "Follow up on an interest they mentioned. Notice whether they ask you something in return.",
    high: "Try moving an easy text exchange to a short conversation in person, if you both want to.",
  },
  intimacy: {
    low: "Stay with an easy subject you would feel comfortable discussing again tomorrow.",
    mid: "Share a small detail about yourself and let the conversation find its own pace.",
    high: "Even if the conversation gets deep quickly, check that you both want to keep going before sharing more.",
  },
  attraction: {
    low: "Ask yourself whether you enjoy their company when you’re free to stop trying to impress them.",
    mid: "Look for the setting where curiosity comes naturally. Try a shared interest instead of a big romantic gesture.",
    high: "Name something specific you like about them beyond the thrill of getting a reply.",
  },
  conflict: {
    low: "Notice how a small no is received. You can step back if a preference turns into pressure.",
    mid: "If a joke lands badly, try a brief clarification and give them a chance to respond.",
    high: "Notice whether you can both change your minds about a plan without anyone having to smooth it over.",
  },
  longTerm: {
    low: "Leave the next step small. See whether one plan actually happens before imagining a whole season together.",
    mid: "Look for a repeated pattern of follow-through across a couple of ordinary weeks.",
    high: "If you both want to meet, pick a time that fits your real schedules and see how it feels to make plans together.",
  },
};

const observe: Record<DimensionKey, string> = {
  attraction: "a moment you wanted to stay a little longer",
  communication: "a time when a few words made something click",
  emotional: "a gesture that helped you feel understood",
  intimacy: "a detail you felt safe sharing",
  conflict: "a moment when the tension began to ease",
  longTerm: "a small promise that was kept",
};
const check: Record<DimensionKey, string> = {
  attraction: "what you enjoy when nobody is trying to impress anyone",
  communication: "whether the words and the meaning line up",
  emotional: "what kind of comfort actually helps",
  intimacy: "how much feels comfortable to share",
  conflict: "what happens after a small misunderstanding",
  longTerm: "who makes time for an ordinary plan",
};

// Keep calculated scores intact even when optional prose generation is enabled.
export function personalize(base: ReportData, scene: Scene, first: string, second: string): ReportData {
  const context = scenes[scene];
  const profile = birthdayType(first, second);
  const { high, other } = chartReading(base.scores);
  const { answer, bridge, question, questionBasis, words } = readingCopy(base.scores, scene);
  const tips = scene === "ex" ? solo : scene === "crush" ? crush : null;
  const dimensions = base.dimensions.map(item => tips
    ? { ...item, advice: tips[item.key][band(item.score)] }
    : item);
  dimensions.sort((a, b) => Number(b.key === context.focus) - Number(a.key === context.focus));
  const aspects = base.aspects.map(({ reflection, ...aspect }) => {
    if (scene !== "ex") return aspect;
    return { ...aspect, friction: reflection ?? "What would you want to feel different if this came up again?" };
  });
  const actions = scene === "ex" ? [
    `Recall ${observe[high]}. Which part of it would you like to carry forward?`,
    `Looking back, write one sentence about ${check[other]}. What would you want next time?`,
    context.action,
  ] : [
    `Think back to ${observe[high]}. What made that possible?`,
    context.action,
    `Over the next week, notice ${check[other]}. Write down one example while it’s fresh.`,
  ];
  return {
    ...base,
    scene,
    dimensions,
    aspects,
    actions,
    opening: { question, questionBasis, words },
    theme: { title: profile.name, summary: `${bridge} ${answer}` },
    share: { ...base.share, summary: profile.line },
  };
}
