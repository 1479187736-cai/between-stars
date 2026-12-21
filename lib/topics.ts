export const topics = {
  attraction: { title: "Why are you so drawn", accent: "to each other?", hint: "Explore your chemistry and where you might misread each other.", label: "Attraction", admin: "相互吸引", dimension: "attraction" },
  memories: { title: "Why is it so hard", accent: "to let go?", hint: "Find what you miss most and a small way to make it yours again.", label: "Letting go", admin: "难以放下", dimension: "emotional" },
  conflict: { title: "Why does this fight", accent: "keep coming back?", hint: "See where you talk past each other and how to break the loop.", label: "Conflict", admin: "反复争吵", dimension: "conflict" },
  connection: { title: "What makes this bond", accent: "feel different?", hint: "Notice the little ways you make each other feel understood.", label: "Closeness", admin: "亲密与暧昧", dimension: "intimacy" },
  future: { title: "What could help your", accent: "relationship last?", hint: "Explore the everyday habits that could bring you closer over time.", label: "Long-term love", admin: "长期相处", dimension: "longTerm" },
} as const;

export type Topic = keyof typeof topics;
export const topicKeys = Object.keys(topics) as Topic[];
export function getTopic(value: unknown): Topic {
  return typeof value === "string" && Object.hasOwn(topics, value) ? value as Topic : "attraction";
}
