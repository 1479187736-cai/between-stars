import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StatusPoller } from "@/components/StatusPoller";
import { tokensMatch } from "@/lib/auth";
import { getOrder } from "@/lib/store";

export const metadata: Metadata = {
  title: "Your report",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SuccessPage({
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
      <main className="bg-cream">
        <section className="mx-auto max-w-2xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Thank you</p>
          <h1 className="mt-5 font-serif text-5xl leading-[0.95] md:text-6xl">
            {order.chartA.input.name}
            <span className="mx-2 italic text-wine">&amp;</span>
            {order.chartB.input.name}
          </h1>
          <p className="mt-4 font-serif text-2xl text-wine">{order.preview.theme}</p>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
            Your payment is being confirmed on the server, then the full reading is written from your real
            chart calculations.
          </p>

          <div className="mt-10 border border-ink/15 bg-paper p-7 md:p-9">
            <StatusPoller orderId={order.id} token={order.accessToken} initialStatus={order.status} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <Link
              href={`/preview/${order.id}?token=${order.accessToken}`}
              className="underline decoration-ink/20 underline-offset-4 hover:text-wine"
            >
              Back to preview
            </Link>
            <Link href="/terms" className="underline decoration-ink/20 underline-offset-4 hover:text-wine">
              Terms &amp; refunds
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
