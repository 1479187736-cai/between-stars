import { TypeEmblem } from "@/components/TypeEmblem";
import Link from "next/link";
import { chartReading } from "@/lib/connection";
import type { Scores } from "@/lib/types";
import { ShareCard } from "./ConnectionCard";

export function ChartContrast({ scores, sample = false }: { scores: Scores; sample?: boolean }) {
  const { profile, contrast, points, insight } = chartReading(scores);
  return (
    <section className="contrast-sheet" aria-label="Relationship pattern">
      <p className="eyebrow text-wine">{sample ? "Sample · Maya & Theo" : "Your chart type"}</p>
      <h2>
        <Link href={`/types/${profile.slug}`}>
          <span aria-hidden="true">
            <TypeEmblem mark={profile.mark} />
          </span>{" "}
          {profile.name} <sup>↗</sup>
        </Link>
      </h2>
      <p className="contrast-line">{profile.line}</p>
      <div className="twin-scores">
        {points.map((point) => (
          <div key={point.key}>
            <strong>{point.score}</strong>
            <span>{point.label}</span>
          </div>
        ))}
      </div>
      <p>
        <b>{contrast ? "Your biggest contrast" : "Two themes to notice"}.</b> {insight}
      </p>
      <p className="fine">Chart scores out of 100, not odds of a successful relationship.</p>
      {sample ? (
        <Link className="text-wine underline underline-offset-4" href="/sample">
          Read the full example →
        </Link>
      ) : (
        <ShareCard
          kind="chart"
          title={profile.name}
          subtitle={contrast ? "Biggest contrast" : "Two key themes"}
          message={profile.line}
          points={points}
        />
      )}
    </section>
  );
}
