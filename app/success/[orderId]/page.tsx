import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StatusPoller } from "@/components/StatusPoller";
import { tokensMatch } from "@/lib/auth";
import { appUrl, PRODUCT } from "@/lib/config";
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

  const successUrl = `${appUrl()}/success/${order.id}?token=${order.accessToken}`;
  const reference = order.id.slice(0, 8).toUpperCase();
  const supportHref = `mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent(
    `Report link request — ${reference}`,
  )}`;

  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-2xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Thank you</p>
          <h1 className="mt-5 break-words font-serif text-5xl leading-[0.95] md:text-6xl">
            {order.chartA.input.name}
            <span className="mx-2 italic text-wine">&amp;</span>
            {order.chartB.input.name}
          </h1>
          <p className="mt-4 font-serif text-2xl text-wine">{order.preview.theme}</p>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
            Your payment is being confirmed on the server, then the full reading is written from your real
            chart calculations.
          </p>

          <div className="mt-8 border border-gold/40 bg-paper p-6 md:p-7">
            <p className="eyebrow text-wine">Save this page</p>
            <p className="mt-3 text-sm leading-7 text-ink/85">
              This is the only place we deliver your report, and we do not email it automatically. Bookmark
              this page now (Ctrl/Cmd + D), or copy the private link somewhere safe. When generation
              finishes, the report and PDF download appear below.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CopyLinkButton url={successUrl} label="Copy private link" />
              <span className="text-[0.68rem] leading-5 text-muted">
                Anyone with this link can open the report.
              </span>
            </div>
            <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-6 text-muted">
              Order reference <span className="font-mono text-ink">{reference}</span>. If you lose the link,
              email{" "}
              <a
                href={supportHref}
                className="text-wine underline decoration-wine/30 underline-offset-4"
              >
                {PRODUCT.supportEmail}
              </a>{" "}
              with this reference and the email you used at checkout, if you gave one.
            </p>
          </div>

          <div className="mt-6 border border-ink/15 bg-paper p-7 md:p-9">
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
