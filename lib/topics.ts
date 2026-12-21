export const topics = {
  attraction: { title: "Why are you so drawn", accent: "to each other?", label: "Attraction", admin: "相互吸引", dimension: "attraction" },
  memories: { title: "Why is it so hard", accent: "to let go?", label: "Letting go", admin: "难以放下", dimension: "emotional" },
  conflict: { title: "Why do you keep having", accent: "the same fight?", label: "Conflict", admin: "反复争吵", dimension: "conflict" },
  connection: { title: "What makes this bond", accent: "feel different?", label: "Closeness", admin: "亲密与暧昧", dimension: "intimacy" },
  future: { title: "What could help your", accent: "relationship last?", label: "Long-term love", admin: "长期相处", dimension: "longTerm" },
} as const;

export type Topic = keyof typeof topics;
export const topicKeys = Object.keys(topics) as Topic[];
export function getTopic(value: unknown): Topic {
  return typeof value === "string" && Object.hasOwn(topics, value) ? value as Topic : "attraction";
}
