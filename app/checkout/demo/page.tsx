import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoPayButton } from "@/components/DemoPayButton";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { tokensMatch } from "@/lib/auth";
import { PRODUCT } from "@/lib/config";
import { getOrder } from "@/lib/store";

export const metadata: Metadata = {
  title: "Demo checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DemoCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  const { order: orderId, token } = await searchParams;
  const demoAllowed =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_CHECKOUT === "1";
  if (!demoAllowed) notFound();

  const order = orderId ? getOrder(orderId) : null;
  if (!order || !tokensMatch(order.accessToken, token)) notFound();

  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-2xl px-5 py-16 md:px-8 md:py-24">
          <div className="border border-wine/30 bg-blush/30 p-4 text-center text-xs leading-6 text-wine">
            <strong className="font-medium">Demo mode.</strong> No card is charged. This build uses a
            simulated payment so you can test the full report flow.
          </div>

          <div className="mt-8 border border-ink/15 bg-paper p-7 md:p-10">
            <p className="eyebrow text-wine">Checkout</p>
            <h1 className="mt-4 break-words font-serif text-4xl leading-none md:text-5xl">
              {order.chartA.input.name} &amp; {order.chartB.input.name}
            </h1>
            <p className="mt-3 font-serif text-xl text-wine">{order.preview.theme}</p>

            <div className="mt-8 border-t border-ink/15 pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">Between Stars synastry report</span>
                <span className="font-serif text-3xl">{PRODUCT.priceLabel}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted">
                One-time purchase. Includes the private online report, the 4-page PDF and the share card.
              </p>
            </div>

            <div className="mt-7">
              <DemoPayButton orderId={order.id} token={order.accessToken} />
            </div>

            <p className="mt-4 text-center text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Simulated payment · No subscription
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-muted">
            <Link
              href={`/preview/${order.id}?token=${order.accessToken}`}
              className="underline decoration-ink/20 underline-offset-4 hover:text-wine"
            >
              Back to preview
            </Link>
            <Link href="/terms" className="underline decoration-ink/20 underline-offset-4 hover:text-wine">
              Terms
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
