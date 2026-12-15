import type { CSSProperties } from "react";
import type { NatalChart, SynastryAspect } from "@/lib/types";

const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"] as const;
const INK = "#1E1B18";
const PAPER = "#FBF7EF";
const GOLD = "#B08A54";
const WINE = "#6C2B35";
const HAIRLINE = "#DCD1BF";
const MUTED = "#6F675D";

function point(longitude: number, radius: number, cx: number, cy: number) {
  const rad = ((longitude - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
}

function contactColor(tone: SynastryAspect["tone"]) {
  return tone === "harmony" ? GOLD : WINE;
}

export function AspectContact({
  chartA,
  chartB,
  aspect,
  className = "",
}: {
  chartA: NatalChart;
  chartB: NatalChart;
  aspect: SynastryAspect;
  className?: string;
}) {
  const a = point(chartA.placements[aspect.aKey]?.longitude ?? 0, 17, 22, 22);
  const b = point(chartB.placements[aspect.bKey]?.longitude ?? 0, 17, 50, 22);

  return (
    <svg viewBox="0 0 72 44" width="72" height="44" aria-hidden="true" className={className}>
      <circle cx="22" cy="22" r="17" fill="none" stroke={HAIRLINE} strokeWidth="0.8" />
      <circle cx="50" cy="22" r="17" fill="none" stroke={HAIRLINE} strokeWidth="0.8" />
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={contactColor(aspect.tone)} strokeWidth="1.4" />
      <circle cx={a.x} cy={a.y} r="2.6" fill={INK} />
      <circle cx={b.x} cy={b.y} r="2.6" fill={PAPER} stroke={INK} strokeWidth="1" />
    </svg>
  );
}

export function StarChart({
  chartA,
  chartB,
  aspects,
  score,
  className = "",
  showNames = true,
  animateContacts = false,
}: {
  chartA: NatalChart;
  chartB: NatalChart;
  aspects: SynastryAspect[];
  score: number;
  className?: string;
  showNames?: boolean;
  animateContacts?: boolean;
}) {
  const charts = [
    { chart: chartA, cx: 200, label: "A" },
    { chart: chartB, cx: 360, label: "B" },
  ];
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      viewBox="0 0 560 360"
      role="img"
      aria-label={`Two natal charts for ${chartA.input.name} and ${chartB.input.name}, connected by ${aspects.length} cross-chart aspects. Gold lines show support; wine lines show friction or intensity.`}
      className={className}
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      {charts.map(({ chart, cx, label }) => (
        <g key={label}>
          <circle cx={cx} cy="185" r="130" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="1" />
          {ticks.map((tick, index) => {
            const outer = point(tick, 130, cx, 185);
            const inner = point(tick, index % 3 === 0 ? 122 : 126, cx, 185);
            return (
              <line
                key={tick}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke={HAIRLINE}
                strokeWidth={index % 3 === 0 ? 1 : 0.65}
              />
            );
          })}
          {showNames ? (
            <text
              x={cx}
              y="30"
              textAnchor="middle"
              fontSize="11"
              letterSpacing="1.8"
              fill={MUTED}
              fontFamily="Helvetica, Arial, sans-serif"
            >
              {`${label} · ${chart.input.name}`.toUpperCase()}
            </text>
          ) : null}
        </g>
      ))}

      {aspects.map((aspect, index) => {
        const a = point(chartA.placements[aspect.aKey]?.longitude ?? 0, 130, 200, 185);
        const b = point(chartB.placements[aspect.bKey]?.longitude ?? 0, 130, 360, 185);
        return (
          <line
            key={`${aspect.aKey}-${aspect.bKey}-${index}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={contactColor(aspect.tone)}
            strokeWidth="1.4"
            strokeLinecap="round"
            pathLength={1}
            className={`chart-contact chart-contact-${index % 3}${animateContacts ? " chart-contact-intro" : ""}`}
          />
        );
      })}

      {charts.map(({ chart, cx, label }) => (
        <g key={label}>
          {PLANETS.map((key) => {
            const p = point(chart.placements[key]?.longitude ?? 0, 130, cx, 185);
            return label === "A" ? (
              <circle key={key} cx={p.x} cy={p.y} r="3.4" fill={INK} />
            ) : (
              <circle key={key} cx={p.x} cy={p.y} r="3.4" fill={PAPER} stroke={INK} strokeWidth="1.1" />
            );
          })}
        </g>
      ))}

      <circle cx="280" cy="185" r="38" fill={PAPER} stroke={HAIRLINE} strokeWidth="0.8" />
      <text x="280" y="181" textAnchor="middle" fontSize="32" fill={INK} fontFamily="Georgia, serif">
        {score}
      </text>
      <text
        x="280"
        y="199"
        textAnchor="middle"
        fontSize="7"
        letterSpacing="2"
        fill={MUTED}
        fontFamily="Helvetica, Arial, sans-serif"
      >
        OVERALL
      </text>
    </svg>
  );
}

function imageLineStyle(
  a: { x: number; y: number },
  b: { x: number; y: number },
  color: string,
  thickness: number,
): CSSProperties {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return {
    position: "absolute",
    left: `${(midpoint.x / 560) * 100}%`,
    top: `${(midpoint.y / 360) * 100}%`,
    width: `${(length / 560) * 100}%`,
    height: thickness,
    background: color,
    transform: `translate(-50%, -50%) rotate(${angle}deg)`,
    transformOrigin: "50% 50%",
  };
}

// next/og renders positioned HTML reliably but drops SVG geometry. This is the
// same coordinate system and data as StarChart, expressed without SVG nodes.
export function ImageStarChart({
  chartA,
  chartB,
  aspects,
  score,
}: {
  chartA: NatalChart;
  chartB: NatalChart;
  aspects: SynastryAspect[];
  score: number;
}) {
  const charts = [
    { chart: chartA, cx: 200, label: "A" },
    { chart: chartB, cx: 360, label: "B" },
  ];
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div style={{ position: "relative", display: "flex", width: "100%", height: "100%" }}>
      {charts.map(({ cx, label }) => (
        <div
          key={label}
          style={{
            position: "absolute",
            left: `${((cx - 130) / 560) * 100}%`,
            top: `${(55 / 360) * 100}%`,
            width: `${(260 / 560) * 100}%`,
            height: `${(260 / 360) * 100}%`,
            border: "1px solid rgba(30,27,24,0.28)",
            borderRadius: "50%",
          }}
        />
      ))}

      {charts.flatMap(({ cx, label }) =>
        ticks.map((tick, index) => (
          <div
            key={`${label}-${tick}`}
            style={imageLineStyle(
              point(tick, 130, cx, 185),
              point(tick, index % 3 === 0 ? 122 : 126, cx, 185),
              HAIRLINE,
              index % 3 === 0 ? 1 : 0.65,
            )}
          />
        )),
      )}

      {aspects.map((aspect, index) => (
        <div
          key={`${aspect.aKey}-${aspect.bKey}-${index}`}
          style={imageLineStyle(
            point(chartA.placements[aspect.aKey]?.longitude ?? 0, 130, 200, 185),
            point(chartB.placements[aspect.bKey]?.longitude ?? 0, 130, 360, 185),
            contactColor(aspect.tone),
            1.5,
          )}
        />
      ))}

      {charts.flatMap(({ chart, cx, label }) =>
        PLANETS.map((key) => {
          const p = point(chart.placements[key]?.longitude ?? 0, 130, cx, 185);
          return (
            <div
              key={`${label}-${key}`}
              style={{
                position: "absolute",
                left: `${(p.x / 560) * 100}%`,
                top: `${(p.y / 360) * 100}%`,
                width: 6,
                height: 6,
                borderRadius: 6,
                background: label === "A" ? INK : PAPER,
                border: `1px solid ${INK}`,
                transform: "translate(-50%, -50%)",
              }}
            />
          );
        }),
      )}

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: `${(185 / 360) * 100}%`,
          width: `${(76 / 560) * 100}%`,
          height: `${(76 / 360) * 100}%`,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          border: `1px solid ${HAIRLINE}`,
          background: PAPER,
          color: INK,
        }}
      >
        <div style={{ display: "flex", fontSize: 25, lineHeight: 1 }}>{score}</div>
        <div style={{ display: "flex", marginTop: 5, fontSize: 7, letterSpacing: 2, color: MUTED }}>OVERALL</div>
      </div>
    </div>
  );
}
