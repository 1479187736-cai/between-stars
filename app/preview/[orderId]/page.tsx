import { topics } from "@/lib/topics";
import { buildDimensions } from "@/lib/interpretation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutButton } from "@/components/CheckoutButton";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StarChart } from "@/components/StarChart";
import { Track } from "@/components/Track";
import { tokensMatch } from "@/lib/auth";
import { PRODUCT } from "@/lib/config";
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

  const topic = order.topic && topics[order.topic];
  const focus = topic && buildDimensions(order.scores, order.topAspects).find(item => item.key === topic.dimension);

  return (
    <>
      <SiteHeader />
      <Track event="preview_view" />
      <main className="chart-page">
        <section className="mx-auto max-w-6xl px-5 pb-14 pt-7 md:px-8 md:pb-20 md:pt-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-wine">Your free preview</p>
              <h1 className="mt-3 break-words font-serif text-4xl leading-none tracking-[-0.02em] md:text-6xl">
                {order.chartA.input.name}
                <span className="mx-2 italic text-wine">&amp;</span>
                {order.chartB.input.name}
              </h1>
            </div>
            <Link
              href="/create"
              className="text-micro uppercase tracking-[0.18em] text-muted underline decoration-ink/20 underline-offset-4 transition-colors hover:text-wine"
            >
              Edit details
            </Link>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <div>
              {topic && focus && <section className="chart-focus">
                <p>{focus.label} · {focus.score}/100</p>
                <h2>{topic.title} {topic.accent}</h2>
                <div>{focus.explanation}</div>
              </section>}
              <div className="border-t border-ink/15 pt-4">
                <p className="text-micro uppercase tracking-[0.18em] text-muted">What comes naturally</p>
                <p className="mt-3 font-serif text-4xl leading-none text-wine md:text-5xl">
                  {order.preview.theme}
                </p>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/90">{order.preview.strength}</p>
              </div>

              <div className="mt-5 border-t border-ink/15 pt-4">
                <p className="text-micro uppercase tracking-[0.18em] text-muted">Where you might misread each other</p>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-ink/90">{order.preview.watch}</p>
              </div>

              <a href="#unlock-report" className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-wine md:w-auto">
                Unlock the full report · {PRODUCT.priceLabel}
              </a>

              <div className="mt-8 border-t border-ink/15 pt-6">
                <p className="text-micro uppercase tracking-[0.18em] text-muted">The full report adds</p>
                <ul className="mt-4 grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
                  {[
                    "How you each show care, in plain English",
                    "Where you tend to misread each other",
                    "Three things to try together",
                    "All six relationship dimensions",
                    "A designed 4-page PDF",
                    "A share card without birth data",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-wine" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div id="unlock-report" className="rounded-2xl mt-8 scroll-mt-20 border border-ink/15 bg-paper p-5 md:p-7">
                <p className="font-serif text-2xl leading-tight">Your full reading · {PRODUCT.priceLabel}</p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  One payment in USD, plus any tax shown at checkout. No subscription or account required.
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">
                  If the report is missing, fails to generate, or differs materially from what you bought,
                  contact us within 14 days of purchase. See our{" "}
                  <Link href="/terms#refunds" className="font-medium text-wine underline underline-offset-4">refund policy</Link>
                  {" "}and{" "}
                  <Link href="/#faq" className="font-medium text-wine underline underline-offset-4">FAQ</Link>.
                </p>
                <div className="mt-6 border-t border-ink/10 pt-5">
                  <CheckoutButton orderId={order.id} token={order.accessToken} priceLabel={PRODUCT.priceLabel} />
                </div>
                <p className="mt-5 border-t border-ink/10 pt-4 text-micro leading-5 text-muted">
                  Secure checkout by Waffo. By continuing you agree to the{" "}
                  <Link href="/terms" className="underline decoration-ink/20 underline-offset-4 hover:text-wine">
                    Terms
                  </Link>{" "}
                  and ask us to start delivery immediately, acknowledging that the 14-day withdrawal right
                  ends once the report is available. Refunds are covered in the Terms.
                </p>
              </div>

              <p className="mt-5 text-xs leading-6 text-muted">
                {order.chartA.timeKnown && order.chartB.timeKnown
                  ? "Both birth times were provided, so rising signs are shown and time-sensitive placements are read as exact."
                  : "At least one birth time was not provided. The chart is calculated at noon and checked across the full day; time-sensitive contacts are marked approximate in the report."}
              </p>
            </div>

            <div className="md:pt-4 lg:sticky lg:top-24 lg:self-start lg:pt-2">
              <div className="chart-plate p-5 md:p-7">
                <div className="flex items-center justify-between border-b border-ink/10 pb-4 text-micro uppercase tracking-[0.18em] text-muted">
                  <span>Preview chart</span>
                  <span>{order.scores.overall}/100</span>
                </div>
                <StarChart
                  chartA={order.chartA}
                  chartB={order.chartB}
                  aspects={[]}
                  score={order.scores.overall}
                  className="mx-auto mt-3 w-full max-w-[330px]"
                />
                <div className="mt-3 flex flex-col items-center gap-1.5 text-micro uppercase tracking-[0.18em] text-muted sm:flex-row sm:justify-center sm:gap-6">
                  <span>Two separate charts</span>
                  <span>Contacts in the full report</span>
                </div>
                <p className="mt-5 border-t border-ink/10 pt-4 text-xs leading-6 text-muted">
                  The preview chart shows the two charts and the overall indicator. The full report draws the
                  aspect lines and explains each contact.
                </p>
              </div>

              <div className="mt-6 border border-ink/10 p-5 text-xs leading-6 text-muted">
                <p className="text-micro uppercase tracking-[0.18em] text-wine">Private by default</p>
                <p className="mt-2">
                  Your report link is unguessable. We do not include birth dates, birthplaces or contact
                  details on the share card.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
