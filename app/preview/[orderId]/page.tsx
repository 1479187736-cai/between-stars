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

  return (
    <>
      <SiteHeader />
      <Track event="preview_view" />
      <main className="bg-cream">
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-wine">Your free preview</p>
              <h1 className="mt-5 break-words font-serif text-5xl leading-[0.95] tracking-[-0.02em] md:text-7xl">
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

          <div className="mt-12 grid gap-10 md:grid-cols-[1fr_0.85fr] md:gap-16 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <div>
              <div className="border-t border-ink/15 pt-6">
                <p className="text-micro uppercase tracking-[0.18em] text-muted">The relationship theme</p>
                <p className="mt-3 font-serif text-4xl leading-none text-wine md:text-5xl">
                  {order.preview.theme}
                </p>
                <p className="mt-5 max-w-xl text-[1rem] leading-8 text-ink/80">{order.preview.strength}</p>
              </div>

              <div className="mt-8 border-t border-ink/15 pt-6">
                <p className="text-micro uppercase tracking-[0.18em] text-muted">Worth noticing</p>
                <p className="mt-3 max-w-xl text-[0.98rem] leading-8 text-ink/80">{order.preview.watch}</p>
              </div>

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

              <div className="mt-9 border border-ink/15 bg-paper p-6 md:p-7">
                <p className="font-serif text-2xl leading-tight">One report. {PRODUCT.priceLabel}, once.</p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  No subscription. No account. Instant download after generation.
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
              <div className="border border-ink/10 bg-paper p-5 shadow-card md:p-7">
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
