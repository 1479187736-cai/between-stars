import Link from "next/link";
import { AspectContact, StarChart } from "./StarChart";
import { CopyLinkButton } from "./CopyLinkButton";
import { PRODUCT } from "@/lib/config";
import type { NatalChart, ReportData, SynastryAspect } from "@/lib/types";

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="mt-3 h-px w-full bg-ink/15">
      <div
        className="h-px bg-wine"
        style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
        aria-hidden
      />
    </div>
  );
}

export function ReportView({
  report,
  chartA,
  chartB,
  aspects,
  downloadUrl,
  shareUrl,
  storyUrl,
  sample = false,
  sharePageUrl,
}: {
  report: ReportData;
  chartA: NatalChart;
  chartB: NatalChart;
  aspects: SynastryAspect[];
  downloadUrl: string;
  shareUrl?: string;
  storyUrl?: string;
  sample?: boolean;
  sharePageUrl?: string;
}) {
  return (
    <main className="bg-cream">
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <p className="eyebrow text-wine">{sample ? "Sample report" : "Your private report"}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
              Synastry · {report.scores.overall}/100
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={downloadUrl}
              className="rounded-full bg-ink px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-cream transition-colors hover:bg-wine"
            >
              Download PDF
            </a>
            {shareUrl ? (
              <a
                href={shareUrl}
                download
                className="rounded-full border border-ink/20 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-ink transition-colors hover:border-wine hover:text-wine"
              >
                Share card
              </a>
            ) : null}
            {storyUrl ? (
              <a
                href={storyUrl}
                download
                className="rounded-full border border-ink/20 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-ink transition-colors hover:border-wine hover:text-wine"
              >
                Story card
              </a>
            ) : null}
            {sharePageUrl ? <CopyLinkButton url={sharePageUrl} /> : null}
          </div>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div className="animate-fadeUp">
            <h1 className="break-words font-serif text-[3.4rem] leading-[0.95] tracking-[-0.02em] md:text-[5.2rem]">
              {report.people.a.name}
              <span className="mx-2 font-normal italic text-wine">&amp;</span>
              {report.people.b.name}
            </h1>
            <p className="mt-7 font-serif text-3xl leading-tight text-wine md:text-4xl">
              {report.theme.title}
            </p>
            <p className="mt-5 max-w-xl text-[1.02rem] leading-8 text-muted">{report.theme.summary}</p>

            <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-ink/15 pt-6 text-sm sm:grid-cols-4">
              {[
                ["Sun", report.people.a.sun, report.people.b.sun],
                ["Moon", report.people.a.moon, report.people.b.moon],
                ["Rising", report.people.a.ascendant, report.people.b.ascendant],
                ["Venus", report.people.a.venus, report.people.b.venus],
              ].map(([label, a, b]) => (
                <div key={label}>
                  <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted">{label}</p>
                  <p className="mt-1.5 font-serif text-lg">{a}</p>
                  <p className="font-serif text-lg text-wine">{b}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto w-full max-w-[420px] animate-fadeUp [animation-delay:120ms]">
            <div className="relative rounded-[2rem] border border-ink/10 bg-paper p-5 shadow-card md:p-7">
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
              <StarChart chartA={chartA} chartB={chartB} aspects={aspects} score={report.scores.overall} className="w-full" />
              <div className="mt-2 flex items-center justify-center gap-6 text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />Support</span>
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-wine" />Friction / intensity</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-wine">01 · The reading</p>
              <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">Six dimensions</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted">
              Each score comes from the same aspect rules. The numbers are a map, not a grade.
            </p>
          </div>

          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {report.dimensions.map((dimension) => (
              <article key={dimension.key} className="border-t border-ink/15 pt-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[0.68rem] uppercase tracking-[0.18em] text-wine">{dimension.label}</h3>
                  <span className="font-serif text-3xl">{dimension.score}</span>
                </div>
                <ScoreBar score={dimension.score} />
                <p className="mt-4 text-sm leading-7 text-ink/85">{dimension.explanation}</p>
                <p className="mt-3 text-sm leading-7 text-wine">{dimension.advice}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-wine">02 · The aspects</p>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">Three defining contacts</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            Three cross-chart contacts, each holding a gift and a growing edge together.
          </p>
        </div>

        <div className="space-y-10">
          {report.aspects.map((aspect, index) => (
            <article key={`${aspect.title}-${index}`} className="grid gap-6 border-t border-ink/15 pt-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <div>
                <p className="font-serif text-4xl text-ink/20">0{index + 1}</p>
                <h3 className="mt-2 font-serif text-3xl leading-none">{aspect.title}</h3>
                <p className="mt-3 text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                  {aspect.orb} · {aspect.tone}
                  {aspect.uncertain ? (
                    <span className="ml-2 border border-wine/30 px-2 py-0.5 text-[0.55rem] text-wine">
                      Approximate time
                    </span>
                  ) : null}
                </p>
                {aspects[index] ? (
                  <AspectContact
                    chartA={chartA}
                    chartB={chartB}
                    aspect={aspects[index]}
                    className="mt-5 h-12 w-20"
                  />
                ) : null}
              </div>
              <div>
                <p className="text-sm leading-7 text-ink/85">{aspect.pattern}</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">The gift</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{aspect.gift}</p>
                  </div>
                  <div>
                    <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">The friction</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{aspect.friction}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-24">
          <div>
            <p className="eyebrow text-wine">03 · The practice</p>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">Three things to try</h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
              Small experiments for the next few weeks. Choose one. Notice what shifts.
            </p>
          </div>
          <div className="space-y-7">
            {report.actions.map((action, index) => (
              <div key={action} className="flex gap-5 border-t border-ink/15 pt-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-wine/40 font-serif text-sm text-wine">
                  {index + 1}
                </span>
                <p className="text-sm leading-7 text-ink/85">{action}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div>
            <p className="eyebrow text-wine">04 · Share the feeling</p>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">A card for the group chat</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted">
              Names, theme, score and your two-chart map. No birth dates, birthplaces or contact details. Share it
              only if you want to.
            </p>
            {shareUrl ? (
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={shareUrl}
                  download
                  className="inline-flex rounded-full border border-ink/20 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] transition-colors hover:border-wine hover:text-wine"
                >
                  Download square card
                </a>
                {storyUrl ? (
                  <a
                    href={storyUrl}
                    download
                    className="inline-flex rounded-full border border-ink/20 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] transition-colors hover:border-wine hover:text-wine"
                  >
                    Download story card
                  </a>
                ) : null}
              </div>
            ) : null}
            {sample ? (
              <Link
                href="/create"
                className="mt-7 inline-flex rounded-full bg-wine px-6 py-3 text-[0.68rem] uppercase tracking-[0.16em] text-cream transition-colors hover:bg-ink"
              >
                Create your own — launch price {PRODUCT.priceLabel}
              </Link>
            ) : null}
          </div>

          <div className="relative overflow-hidden border border-ink/10 bg-paper px-6 py-8 text-ink shadow-soft md:px-8">
            <p className="relative text-[0.65rem] uppercase tracking-[0.24em] text-wine">Between Stars</p>
            <div className="relative mt-5 border-y border-ink/10 py-3">
              <StarChart chartA={chartA} chartB={chartB} aspects={aspects} score={report.share.score} />
            </div>
            <p className="relative mt-6 font-serif text-4xl leading-none md:text-5xl">{report.share.headline}</p>
            <p className="relative mt-4 font-serif text-xl italic text-wine">{report.theme.title}</p>
            <div className="relative mt-8 flex items-end justify-between gap-5 text-[0.6rem] uppercase leading-5 tracking-[0.16em] text-muted">
              <p>A private reading for two</p>
              <p className="text-right">betweenstars.studio</p>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-ink/15 pt-6 text-xs leading-6 text-muted">
          <p>
            {report.timeKnown.a && report.timeKnown.b
              ? "Both birth times were provided, so rising signs are shown and time-sensitive placements are read as exact. This edition reads planets and aspects; it does not use house overlays."
              : "At least one birth time was not provided. We calculate the chart at noon, then check 00:00 and 23:59. A planet that changes sign is shown as a range, and contacts that appear at only one end of the day are marked Approximate time and given half weight. The reading focuses on what holds across the day."}
          </p>
          <p className="mt-2">
            Entertainment and self-reflection only. Not a prediction of specific events, and not a
            substitute for professional advice. Astrology is a symbolic language; use what is useful and
            leave the rest.
          </p>
        </div>
      </section>
    </main>
  );
}
