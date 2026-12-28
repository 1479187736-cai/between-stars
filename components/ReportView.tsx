import { ScoreBasis, TypeBasis } from "./ReadingBasis";
import { birthTimeNote } from "@/lib/reading-copy";
import { DIMENSION_WEIGHT, overallBasis } from "@/lib/scoring";
import Link from "next/link";
import { AspectContact, StarChart } from "./StarChart";
import { CopyLinkButton } from "./CopyLinkButton";
import { ShareCards } from "./ShareCards";
import { PRODUCT } from "@/lib/config";
import type { NatalChart, ReportData, SynastryAspect } from "@/lib/types";

const questions = {
  emotional: "What helps each of you feel understood?",
  communication: "Where do your words get lost?",
  attraction: "What keeps drawing you in?",
  intimacy: "When does it feel safe to open up?",
  conflict: "How do you find your way back after a fight?",
  longTerm: "What helps love fit into ordinary life?",
};

const reflectionQuestions = {
  emotional: "When did you feel understood?",
  communication: "What went unsaid?",
  attraction: "What do you miss about the spark?",
  intimacy: "When did you feel safe opening up?",
  conflict: "What would a real repair have taken?",
  longTerm: "Which parts of daily life worked for you?",
};

const BODY = "text-base leading-[1.65] text-ink/90 md:text-[1.0625rem]";
const LABEL = "text-[0.8125rem] font-semibold tracking-[0.04em] text-wine md:text-sm";

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="score-track mt-3" aria-hidden="true">
      <i style={{ width: Math.max(0, Math.min(100, score)) + "%" }} />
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
  const overall = overallBasis(report.scores);
  return (
    <main className="chart-page">
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-8 md:px-8 md:pb-14 md:pt-12">
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className={LABEL}>{sample ? "Sample report" : "Your private report"}</p>
            <p className="mt-1 text-sm text-muted">
              Synastry · {report.scores.overall}/100
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={downloadUrl}
              className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-medium text-cream transition-colors hover:bg-wine"
            >
              Download PDF
            </a>
            {shareUrl ? (
              <a
                href="#share-cards"
                className="inline-flex min-h-11 items-center rounded-full border border-ink/25 px-4 text-sm font-medium transition-colors hover:border-wine hover:text-wine"
              >
                Share cards
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid items-center gap-7 md:grid-cols-[1.15fr_0.85fr] md:gap-12">
          <div className="min-w-0">
            <h1 className="break-words font-serif text-[3.25rem] leading-[0.98] tracking-[-0.02em] md:text-[5rem]">
              {report.people.a.name}{" "}
              <span className="font-normal italic text-wine">&amp;</span>{" "}
              {report.people.b.name}
            </h1>
            <p className="mt-5 text-sm font-medium text-wine">{report.theme.title}</p>
            {report.scene && <TypeBasis first={chartA.input.date} second={chartB.input.date} />}
            {report.opening && <h2 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">{report.opening.question}</h2>}
            <p className={`mt-3 max-w-[60ch] break-words ${BODY}`}>{report.theme.summary}</p>
            {report.opening?.questionBasis && <p className="mt-2 text-sm leading-6 text-muted">{report.opening.questionBasis}</p>}
            {report.opening && (
              <div className="mt-5 rounded-2xl border border-wine/15 bg-blush/40 p-5">
                <p className={LABEL}>{report.scene === "ex" ? "For your journal" : "In your own words"}</p>
                <blockquote className="my-3 font-serif text-2xl leading-tight text-wine">“{report.opening.words}”</blockquote>
                <CopyLinkButton url={report.opening.words} label={report.scene === "ex" ? "Copy prompt" : "Copy this line"} />
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-ink/15 pt-4 text-sm sm:grid-cols-4">
              {[
                ["Sun", report.people.a.sun, report.people.b.sun],
                ["Moon", report.people.a.moon, report.people.b.moon],
                ["Rising", report.people.a.ascendant, report.people.b.ascendant],
                ["Venus", report.people.a.venus, report.people.b.venus],
              ].map(([label, a, b]) => (
                <div key={label}>
                  <p className="text-[0.8125rem] font-medium text-muted">{label}</p>
                  <p className="mt-1.5 font-serif text-lg">{a}</p>
                  <p className="font-serif text-lg text-wine">{b}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto w-full max-w-[420px] animate-fadeUp [animation-delay:120ms]">
            <div className="chart-plate p-5 md:p-7">
              <StarChart chartA={chartA} chartB={chartB} aspects={aspects} score={report.scores.overall} className="w-full" />
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[0.8125rem] text-muted">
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
              <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">Six questions about you</h2>
            </div>
            <p className="max-w-sm text-base leading-relaxed text-muted">
              Each score comes from the angles between your charts. Use the questions to see which patterns fit your experience.
            </p>
          </div>

          <details className="basis overall-basis">
            <summary>How we calculated the overall score of {report.scores.overall}</summary>
            <p>Our astrology rules give {overall.included.length} of the six themes a score. We multiply each score by its weight, add the results and divide by the total weight. These numbers can’t predict relationship outcomes.</p>
            {report.dimensions.map(d => <p key={d.key}>{d.label} · {overall.included.includes(d.key)
              ? <>{d.score} × {Math.round(DIMENSION_WEIGHT[d.key] * 100)}{d.contributions?.length === 0 && " · original baseline"}</>
              : "No matching angles · excluded"}</p>)}
            {overall.divisor > 0 && Math.round(overall.total / overall.divisor) === report.scores.overall && <p><strong>{overall.total} ÷ {overall.divisor} → {report.scores.overall}</strong> after rounding</p>}
            <p>We use 35–59 for themes to work on, 60–74 for mixed patterns and 75–95 for possible strengths. Your situation guides the questions and exercises.</p>
          </details>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {report.dimensions.map((dimension) => (
              <article key={dimension.key} className="border-t border-ink/15 pt-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-base font-semibold text-wine md:text-lg">{dimension.label}</h3>
                  {report.scores.unmatched?.includes(dimension.key)
                    ? <span className="text-sm text-muted">Unscored</span>
                    : <span className="font-serif text-3xl">{dimension.score}</span>}
                </div>
                {!report.scores.unmatched?.includes(dimension.key) && <ScoreBar score={dimension.score} />}
                <p className="mt-4 font-serif text-3xl font-semibold leading-tight">{report.scene === "ex" ? reflectionQuestions[dimension.key] : questions[dimension.key]}</p>
                <p className={`mt-4 break-words ${BODY}`}>{dimension.explanation}</p>
                <ScoreBasis dimension={dimension} names={[report.people.a.name, report.people.b.name]} />
                <div className="report-advice mt-4">
                  <p className={LABEL}>{report.scene === "ex" ? "For yourself" : "Try this"}</p>
                  <p className={`mt-1 break-words ${BODY}`}>{dimension.advice}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-wine">02 · The aspects</p>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">Three selected chart angles</h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-muted">
            {report.scene === "ex"
              ? "Read these patterns in the past tense. Keep the ones that fit your memories."
              : "See how each pair of planets can bring you closer or pull you in different directions."}
          </p>
        </div>

        <details className="basis overall-basis">
          <summary>Why these three angles?</summary>
          <p>We favor contacts between the Sun, Moon and planets through Saturn, giving priority to angles that hold up when birth times are uncertain. We pick a strong example of harmony, tension and intensity when available, then fill any gaps by strength. Each theme above uses all its matching angles.</p>
        </details>
        <div className="space-y-10">
          {report.aspects.map((aspect, index) => (
            <article key={`${aspect.title}-${index}`} className="grid gap-5 border-t border-ink/15 pt-6 lg:grid-cols-[0.32fr_0.68fr] lg:gap-10">
              <div>
                <h3 className="break-words font-serif text-3xl leading-tight">{aspect.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                  <p>{aspect.orb} · <span className="capitalize">{aspect.tone}</span></p>
                  {aspect.uncertain ? (
                    <span className="border border-wine/30 px-2 py-0.5 text-[0.8125rem] text-wine">
                      Approximate time
                    </span>
                  ) : null}
                </div>
                {aspects[index] ? (
                  <AspectContact
                    chartA={chartA}
                    chartB={chartB}
                    aspect={aspects[index]}
                    className="mt-3 h-10 w-16 lg:mt-4 lg:h-12 lg:w-20"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className={`break-words ${BODY}`}>{aspect.pattern}</p>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 sm:gap-7">
                  <div>
                    <p className={LABEL}>The gift</p>
                    <p className={`mt-1 break-words ${BODY}`}>{aspect.gift}</p>
                  </div>
                  <div>
                    <p className={LABEL}>{report.scene === "ex" ? "Looking back" : "The friction"}</p>
                    <p className={`mt-1 break-words ${BODY}`}>{aspect.friction}</p>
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
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">{report.scene === "ex" ? "Three private reflections" : "Three things to try"}</h2>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
              {report.scene === "ex"
                ? "Pick one prompt to explore on your own. You can leave the rest for another day."
                : "Small experiments for the next few weeks. Choose one. Notice what shifts."}
            </p>
          </div>
          <div className="space-y-7">
            {report.actions.map((action, index) => (
              <div key={action} className="flex gap-5 border-t border-ink/15 pt-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-wine/40 font-serif text-sm text-wine">
                  {index + 1}
                </span>
                <p className={`min-w-0 break-words ${BODY}`}>{action}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="share-cards" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 md:px-8 md:py-20">
        {shareUrl ? <ShareCards squareUrl={shareUrl} storyUrl={storyUrl} /> : (
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            <div>
              <h2 className="font-serif text-4xl leading-none md:text-5xl">Share cards</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
                Take a line from your reading and a question you can ask each other. Choose a square card for a
                message or a vertical card for your Story.
              </p>
              {sample ? (
                <Link
                  href="/create"
                  className="mt-7 inline-flex min-h-11 items-center rounded-full bg-wine px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-ink"
                >
                  Create your own report · {PRODUCT.priceLabel}
                </Link>
              ) : null}
            </div>

            <div className="relative overflow-hidden border border-ink/10 bg-paper px-6 py-8 text-ink shadow-soft md:px-8">
              <p className="text-sm font-medium text-wine">Between Stars</p>
              <div className="mt-5 border-y border-ink/10 py-3">
                <StarChart chartA={chartA} chartB={chartB} aspects={aspects} score={report.share.score} />
              </div>
              <p className="mt-6 break-words font-serif text-4xl leading-none">{report.share.headline}</p>
              <p className="mt-2 font-serif text-xl italic text-wine">{report.theme.title}</p>
              <p className="mt-5 text-sm text-muted">betweenstars.cc</p>
            </div>
          </div>
        )}

        {sharePageUrl ? (
          <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-ink/15 pt-5">
            <p className="text-sm leading-6 text-muted">Anyone with the private report link can open the full report.</p>
            <CopyLinkButton url={sharePageUrl} label="Copy private report link" />
          </div>
        ) : null}

        <div className="mt-10 border-t border-ink/15 pt-6 text-sm leading-6 text-muted">
          <p>
            {birthTimeNote(report.timeKnown)}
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
