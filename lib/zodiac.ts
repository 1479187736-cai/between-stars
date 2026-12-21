export const signs = [
  ["Aries", "making the first move"], ["Taurus", "making everyday moments feel safe"],
  ["Gemini", "finding something new to talk about"], ["Cancer", "remembering the details that matter"],
  ["Leo", "making someone feel chosen"], ["Virgo", "noticing what would make a hard day easier"],
  ["Libra", "making room for both points of view"], ["Scorpio", "asking the question behind the question"],
  ["Sagittarius", "turning an ordinary day into an adventure"], ["Capricorn", "following through on a promise"],
  ["Aquarius", "seeing a familiar problem from a new angle"], ["Pisces", "sensing a mood before anyone speaks"],
] as const;

export const symbols = [..."♈♉♊♋♌♍♎♏♐♑♒♓"];

export function pairSlug(first: number, second: number) {
  const a = signs[Math.min(first, second)][0];
  const b = signs[Math.max(first, second)][0];
  return [a, b].join("-and-").toLowerCase();
}

export const zodiacPairs = signs.flatMap((_, first) =>
  signs.slice(first).map((_, offset) => ({ first, second: first + offset, slug: pairSlug(first, first + offset) }))
);
