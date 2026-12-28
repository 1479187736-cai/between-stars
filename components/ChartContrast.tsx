import { ScoreBasis, TypeBasis } from "./ReadingBasis";
import { TypeEmblem } from "@/components/TypeEmblem";
import Link from "next/link";
import { birthdayType, chartReading } from "@/lib/connection";
import type { Dimension, Scores } from "@/lib/types";
import { ShareCard } from "./ConnectionCard";

export function ChartContrast({ scores, first, second, dimensions, names, sample = false }: {
  scores: Scores;
  first: string;
  second: string;
  dimensions: Dimension[];
  names: [string, string];
  sample?: boolean;
}) {
  const profile = birthdayType(first, second);
  const { contrast, points, insight } = chartReading(scores);
  const contrastTitle = sample ? "Their biggest contrast" : "Your biggest contrast";
  return (
    <section className="contrast-sheet" aria-label="Relationship pattern">
      <p className="eyebrow text-wine">{sample ? "Maya & Theo · Sample reading" : "Your Sun sign type"}</p>
      <h2>
        <Link href={`/types/${profile.slug}`}>
          <span aria-hidden="true">
            <TypeEmblem mark={profile.mark} />
          </span>{" "}
          {profile.name} <sup>↗</sup>
        </Link>
      </h2>
      <p className="contrast-line">{profile.line}</p>
      <TypeBasis first={first} second={second} />
      {sample && <p className="eyebrow sample-stage">With birth cities and times</p>}
      <div className="twin-scores">
        {points.map((point) => (
          <div key={point.key}>
            <strong>{point.score}</strong>
            <span>{point.label}</span>
          </div>
        ))}
      </div>
      <p>
        <b>{contrast ? contrastTitle : "Two themes to notice"}.</b> {insight}
      </p>
      <p className="fine">These scores reflect angles between two birth charts. They can’t predict how a relationship will go.</p>
      {points.map(point => {
        const dimension = dimensions.find(item => item.key === point.key);
        return dimension && <ScoreBasis key={point.key} dimension={dimension} names={names} />;
      })}
      {!sample && (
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
