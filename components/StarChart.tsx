import type { NatalChart, SynastryAspect } from "@/lib/types";

const SIGNS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"] as const;

function point(longitude: number, radius: number, center = 160) {
  const rad = ((longitude - 90) * Math.PI) / 180;
  return { x: center + Math.cos(rad) * radius, y: center + Math.sin(rad) * radius };
}

export function StarChart({
  chartA,
  chartB,
  aspects,
  score,
  className = "",
}: {
  chartA: NatalChart;
  chartB: NatalChart;
  aspects: SynastryAspect[];
  score: number;
  className?: string;
}) {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      viewBox="0 0 320 320"
      role="img"
      aria-label={`Synastry chart for ${chartA.input.name} and ${chartB.input.name}`}
      className={className}
    >
      <circle cx="160" cy="160" r="150" fill="none" stroke="#DCD1BF" strokeWidth="0.8" />
      <circle cx="160" cy="160" r="132" fill="none" stroke="#DCD1BF" strokeWidth="0.6" />
      <circle cx="160" cy="160" r="108" fill="none" stroke="#DCD1BF" strokeWidth="0.6" />
      <circle cx="160" cy="160" r="78" fill="none" stroke="#DCD1BF" strokeWidth="0.6" />

      {ticks.map((tick, index) => {
        const outer = point(tick, 150);
        const inner = point(tick, index % 3 === 0 ? 144 : 147);
        const label = point(tick + 15, 139);
        return (
          <g key={tick}>
            <line
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              stroke="#DCD1BF"
              strokeWidth={index % 3 === 0 ? 1 : 0.6}
            />
            <text
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="13"
              fill="#B08A54"
              fontFamily="Georgia, serif"
            >
              {SIGNS[index]}
            </text>
          </g>
        );
      })}

      {aspects.map((aspect, index) => {
        const a = point(chartA.placements[aspect.aKey]?.longitude ?? 0, 132);
        const b = point(chartB.placements[aspect.bKey]?.longitude ?? 0, 108);
        return (
          <line
            key={`${aspect.aKey}-${aspect.bKey}-${index}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={aspect.tone === "tension" ? "#6C2B35" : "#B08A54"}
            strokeWidth="0.8"
            strokeOpacity="0.55"
          />
        );
      })}

      {PLANETS.map((key) => {
        const a = point(chartA.placements[key]?.longitude ?? 0, 132);
        const b = point(chartB.placements[key]?.longitude ?? 0, 108);
        return (
          <g key={key}>
            <circle cx={a.x} cy={a.y} r="3.2" fill="#6C2B35" />
            <circle cx={b.x} cy={b.y} r="2.6" fill="#B08A54" />
          </g>
        );
      })}

      <circle cx="160" cy="160" r="3" fill="#1E1B18" />
      <text
        x="160"
        y="153"
        textAnchor="middle"
        fontSize="32"
        fill="#1E1B18"
        fontFamily="Georgia, serif"
      >
        {score}
      </text>
      <text
        x="160"
        y="171"
        textAnchor="middle"
        fontSize="7"
        letterSpacing="2"
        fill="#6F675D"
        fontFamily="Helvetica, Arial, sans-serif"
      >
        OVERALL
      </text>
    </svg>
  );
}
