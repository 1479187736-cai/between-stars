import { chartReading } from "./connection";
import { scenes, type Scene } from "./scenes";
import type { DimensionKey, ReportData } from "./types";

const solo: Record<DimensionKey, string> = {
  emotional:
    "Name the reassurance you used to look for. What would help you feel supported today without contacting them?",
  communication: "Rewrite one old misunderstanding in two columns: what was said, and what you inferred.",
  intimacy: "Recall a time you felt safe sharing something. Write down the conditions that made it safe.",
  attraction: "List a detail that drew you in, then the qualities you need beyond that first spark.",
  conflict: "Think of one recurring argument. What would a real repair have looked like in actions, not words?",
  longTerm:
    "Picture an ordinary week in the future you want. Which past habits fit that picture, and which do not?",
};

const crush: Record<DimensionKey, string> = {
  emotional: "Notice how you feel after a conversation. Do you feel seen, or busy trying to impress?",
  communication: "Ask one open question about an interest they mentioned, then leave room for their response.",
  intimacy: "Share a small, low-stakes detail first. Trust can grow without an early confession.",
  attraction: "Name something you like about them that has nothing to do with being liked back.",
  conflict: "Notice how each of you handles a small difference of opinion. Can you disagree without pressure?",
  longTerm:
    "Look for a repeated pattern of follow-through before imagining a future around one good interaction.",
};

// Apply the selected context after any optional prose generation. Never alter the scores.
export function personalize(base: ReportData, scene: Scene): ReportData {
  const context = scenes[scene];
  const { profile, insight } = chartReading(base.scores);
  const tips = scene === "ex" ? solo : scene === "crush" ? crush : null;
  const dimensions = base.dimensions.map((item) => (tips ? { ...item, advice: tips[item.key] } : item));
  dimensions.sort((a, b) => Number(b.key === context.focus) - Number(a.key === context.focus));
  const actions = scene === "curious" ? base.actions : [...context.actions];
  const summary = `${profile.line} ${insight} ${scene === "curious" ? profile.friction : context.insight}`;
  return {
    ...base,
    scene,
    dimensions,
    actions,
    theme: { title: profile.name, summary },
    share: { ...base.share, summary: profile.line },
  };
}
