import { scenes, sceneForTopic } from "@/lib/scenes";
import { readingCopy } from "@/lib/reading-copy";
import { chartReading } from "@/lib/connection";
import { ChartContrast } from "@/components/ChartContrast";
import { computeSynastry } from "@/lib/astrology";
import { buildDimensions } from "@/lib/interpretation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ReportSampler } from "@/components/ReportSampler";
import { CheckoutButton } from "@/components/CheckoutButton";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StarChart } from "@/components/StarChart";
import { Track } from "@/components/Track";
import { tokensMatch } from "@/lib/auth";
import { formatPrice, PRODUCT } from "@/lib/config";
import { getOrder } from "@/lib/store";

export const metadata: Metadata = {
  title: "Your free preview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { orderId } = await params;
  const { token } = await searchParams;
  const order = getOrder(orderId);

  if (!order || !tokensMatch(order.accessToken, token)) notFound();
  if (order.status === "ready") redirect(`/report/${order.accessToken}`);
  if (order.status !== "preview" && order.status !== "pending") {
    redirect(`/success/${order.id}?token=${order.accessToken}`);
  }

  const scene = order.scene ?? sceneForTopic(order.topic);
  const context = scenes[scene];
  const { points } = chartReading(order.scores);
  const { question, questionBasis, moment } = readingCopy(order.scores, scene);
  const aspects = computeSynastry(order.chartA, order.chartB);
  const dimensions = buildDimensions(order.scores, aspects);
  const previewKeys = new Set(points.map(point => point.key));
  const previewAspects = new Set(dimensions
    .filter(item => previewKeys.has(item.key))
    .flatMap(item => item.contributions?.map(entry => entry.aspect) ?? []));
  const focus = dimensions.find(item => item.key === context.focus);
  const scoredCount = 6 - (order.scores.unmatched?.length ?? 0);
  const benefits = [
    scene === "ex" ? "A private writing prompt to keep for yourself" : "A conversation starter you can copy and adapt",
    `A closer look at ${points[0].label.toLowerCase()} and ${points[1].label.toLowerCase()}`,
    scoredCount === 6 ? "All six themes with a score breakdown for each" : `Six themes to explore, with a score breakdown for the ${scoredCount} that have matching angles`,
    "Three selected chart angles explained in everyday language",
    scene === "ex" ? "Three private reflections, without reaching out" : "Three things to try in your situation",
  ];

  return (
    <>
      <SiteHeader />
      <Track event="preview_view" />
      <main className="chart-page">
        <section className="mx-auto max-w-6xl px-5 pb-14 pt-7 md:px-8 md:pb-20 md:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <div>
              <p className="eyebrow text-wine">Your free preview</p>
              <h1 className="mt-3 break-words font-serif text-4xl leading-none tracking-[-0.02em] md:text-6xl">
                {order.chartA.input.name}{" "}
                <span className="mx-1 italic text-wine">&amp;</span>{" "}
                {order.chartB.input.name}
              </h1>
            </div>
            <Link
              href={`/create?scene=${scene}&topic=${context.topic}`}
              className="inline-flex min-h-11 items-center text-sm text-muted underline decoration-ink/30 underline-offset-4 hover:text-wine"
            >
              Edit details
            </Link>
          </div>

          <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-12">
            <div className="contents lg:block">
              <section className="min-w-0" aria-label="Your free insights">
                <ChartContrast dimensions={dimensions} names={[order.personA.name, order.personB.name]} scores={order.scores} first={order.personA.date} second={order.personB.date} />
                <div className="mt-6 border-t border-ink/15 pt-4">
                  <h2 className="eyebrow text-wine">{scene === "curious" ? "A pattern to notice" : context.label}</h2>
                  <p className="mt-3 leading-7">{moment}</p>
                  <p className="mt-3 report-advice leading-7">{context.preview}</p>
                </div>
                {focus && <details className="mt-3 border-b border-ink/15 pb-1">
                  <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-wine">A closer look at {focus.label.toLowerCase()}</summary>
                  <p className="pb-3 text-sm leading-6 text-muted">{focus.explanation}</p>
                </details>}
                <a href="#unlock-report" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-wine underline underline-offset-4 lg:hidden">
                  See the full reading <span aria-hidden="true" className="ml-2">↓</span>
                </a>
              </section>

              <section className="chart-plate order-2 min-w-0 p-5 md:p-7 lg:mt-8" aria-labelledby="preview-chart-title">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-4 text-micro uppercase tracking-[0.18em] text-muted">
                  <h2 id="preview-chart-title">Your preview chart</h2>
                  <span>{order.scores.overall}/100</span>
                </div>
                <StarChart
                  chartA={order.chartA}
                  chartB={order.chartB}
                  aspects={aspects.filter(aspect => previewAspects.has(aspect))}
                  score={order.scores.overall}
                  className="mx-auto mt-3 w-full max-w-[330px]"
                />
                <p className="mt-4 border-t border-ink/10 pt-3 text-sm leading-6 text-muted">
                  The lines show the angles behind your two preview scores. The center shows the weighted average of {scoredCount} themes.{" "}
                  {order.chartA.timeKnown && order.chartB.timeKnown
                    ? "We used both local birth times to calculate the planet positions."
                    : "For an unknown birth time, we calculate the chart at local noon and flag contacts that may change over the day."}
                </p>
              </section>
            </div>

            <section id="unlock-report" aria-labelledby="offer-title" className="reading-offer min-w-0 self-start overflow-hidden rounded-2xl border border-ink/15 bg-paper">
              <div className="reading-offer-summary p-5 sm:p-7">
                <p className="mb-3 text-sm text-amber-100">Your full relationship reading</p>
                <h2 id="offer-title" className="font-serif text-4xl leading-none sm:text-[2.75rem]">{question}</h2>
                <p className="mt-3 text-sm leading-5 text-white/85">{questionBasis}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <s className="reading-offer-old-price text-lg tabular-nums"><span className="sr-only">Previous price </span>{formatPrice(PRODUCT.previousPriceCents)}</s>
                  <strong className="reading-offer-price font-serif text-4xl leading-none tabular-nums"><span className="sr-only">Current price </span>{PRODUCT.priceLabel}</strong>
                  <span className="reading-offer-saving rounded-full px-3 py-1 text-xs font-semibold">Save {formatPrice(PRODUCT.previousPriceCents - PRODUCT.priceCents, 0)}</span>
                </div>
                <ul className="mt-5 grid gap-2.5 text-sm leading-5">
                  {benefits.map(item => <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="reading-offer-price shrink-0">✓</span>{item}
                  </li>)}
                </ul>
                <p className="reading-offer-note mt-5 border-t border-white/20 pt-3 text-sm leading-6">
                  Includes a private online report, a {PRODUCT.reportPages}-page PDF and share cards.
                </p>
                <ReportSampler compact />
                <Link href="/sample" target="_blank" className="reading-offer-sample mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">
                  Read a sample report <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                </Link>
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-sm font-semibold text-ink">One-time payment · No subscription</p>
                <p className="mt-1 text-xs leading-5 text-muted">USD, plus any tax shown at checkout. No account required.</p>
                <CheckoutButton permissionRecorded={Boolean(order.birthPermission)} orderId={order.id} token={order.accessToken} priceLabel={PRODUCT.priceLabel} />
                <p className="mt-4 border-t border-ink/10 pt-3 text-xs leading-5 text-muted">
                  Secure checkout by Waffo. By continuing you agree to the{" "}
                  <Link href="/terms" className="text-wine underline underline-offset-4">terms</Link>.
                  {" "}<Link href="/terms#refunds" className="text-wine underline underline-offset-4">Refund policy</Link>
                </p>
              </div>
            </section>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
