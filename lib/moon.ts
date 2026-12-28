import { Body, Illumination, MoonPhase } from "astronomy-engine";

export const phases = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"] as const;

export function birthMoon(date: string) {
  const noon = new Date(date + "T12:00:00Z");
  const angle = MoonPhase(noon);
  const fraction = Illumination(Body.Moon, noon).phase_fraction;
  // Name a quarter, full or new moon only near the event (about half a day either side).
  const quarter = Math.round(angle / 90);
  const nearEvent = Math.abs(angle - quarter * 90) <= 6;
  const phase = nearEvent ? phases[quarter * 2 % 8] : phases[Math.floor(angle / 90) * 2 + 1];
  return { angle, phase, fraction };
}

export type BirthMoon = ReturnType<typeof birthMoon>;

export function moonStory(a: BirthMoon, b: BirthMoon) {
  const distance = Math.abs(a.angle - b.angle);
  const gap = Math.min(distance, 360 - distance);
  if (gap < 22.5) return {
    title: "In the same light",
    message: "Your moons were close in phase. Think of a moment when you fell into step without asking. What made it feel so easy?",
  };
  if (gap > 157.5) return {
    title: "Two sides of the sky",
    message: "Your moons were nearly half a cycle apart. When one of you is ready to begin and the other is still letting go, what helps you meet in the middle?",
  };
  if ((a.angle < 180) !== (b.angle < 180)) return {
    title: "The tide turns",
    message: "One moon was gathering light while the other was giving it back. Trade two wishes, one thing to make room for and one to put down.",
  };
  return a.angle < 180 ? {
    title: "A little more light",
    message: "Both moons were growing brighter, each at a different point in the climb. What would you like to start together, however small?",
  } : {
    title: "The quiet hours",
    message: "Both moons were growing dimmer. Imagine an evening with the demands of the day stripped away. How would you spend the last hour together?",
  };
}
