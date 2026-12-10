/* Hand-drawn / naive-style accent doodles.
 * Pure SVG, no JS — safe to render in server components.
 * All strokes use currentColor so they tint via text-{color} utilities.
 * Strokes are intentionally slightly wobbly / imperfect for the sketchbook feel.
 */

type DoodleProps = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Four-point sparkle */
export function DoodleStar({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} {...base}>
      <path d="M20 4c1 6 1 6 6 7-5 1-6 1-6 7 0-6-1-6-6-7 5-1 6-1 6-7Z" />
    </svg>
  );
}

/** Hand-drawn wavy underline */
export function DoodleSquiggle({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 120 12" className={className} {...base}>
      <path d="M2 7c10-5 20 5 30 0s20-5 30 0 20 5 30 0 20-5 26 0" />
    </svg>
  );
}

/** Curved arrow, points down-right */
export function DoodleArrow({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 60 60" className={className} {...base}>
      <path d="M8 12c16 4 28 14 38 30" />
      <path d="M40 40l6 4-2 8" />
    </svg>
  );
}

/** Tiny naive constellation: a few stars joined by a wobbly line */
export function DoodleConstellation({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 100 64" className={className} {...base}>
      <path d="M10 50 L32 22 L56 41 L88 14" strokeWidth={1.1} />
      <circle cx="10" cy="50" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="32" cy="22" r="2" fill="currentColor" stroke="none" />
      <circle cx="56" cy="41" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="88" cy="14" r="2.6" fill="currentColor" stroke="none" />
      <path d="M66 30l3-1M70 24l3-1M74 52l3-1M20 12l3-1" strokeWidth={0.9} />
    </svg>
  );
}

/** Imperfect hand-drawn circle (highlight ring) */
export function DoodleCircle({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} {...base}>
      <path d="M40 6c18-1 33 12 34 31-1 20-17 36-37 35C18 71 5 56 6 37 7 18 22 5 40 6Z" />
    </svg>
  );
}

/** Starburst / asterisk */
export function DoodleAsterisk({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} {...base}>
      <path d="M20 6v28M6 20h28M10 10l20 20M30 10L10 30" />
    </svg>
  );
}

/** Hand-drawn check */
export function DoodleCheck({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.8}>
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

/** Small heart */
export function DoodleHeart({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 20s-7-4.5-7-9.5A3.5 3.5 0 0 1 12 8a3.5 3.5 0 0 1 7 2.5c0 5-7 9.5-7 9.5Z" />
    </svg>
  );
}

/** Margin scribble: a loose curly flourish */
export function DoodleFlourish({ className = "" }: DoodleProps) {
  return (
    <svg viewBox="0 0 90 30" className={className} {...base}>
      <path d="M4 18c8-12 16-12 22-4s10 12 18 4 14-10 20-2 10 8 20 4" />
    </svg>
  );
}
