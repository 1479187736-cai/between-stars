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
    `Report help — ${reference}`,
  )}`;
  const reportPath = `/report/${order.accessToken}`;
  const ready = order.status === "ready" && Boolean(order.report);

  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-3xl px-5 py-9 md:px-8 md:py-16">
          <div className="border border-ink/15 border-t-2 border-t-wine bg-paper px-5 py-7 sm:px-10 sm:py-10">
            <StatusPoller
              orderId={order.id}
              token={order.accessToken}
              initialStatus={order.status}
              initialDelivery={ready ? { reportUrl: reportPath, pdfUrl: `/api/reports/${order.accessToken}/pdf` } : undefined}
              reportName={`${order.chartA.input.name} & ${order.chartB.input.name}`}
              theme={order.report?.theme.title ?? order.preview.theme}
              supportHref={supportHref}
              previewHref={`/preview/${order.id}?token=${order.accessToken}`}
            />
          </div>

          <div className="mt-7 border-t border-ink/15 pt-5">
            <h2 className="text-base font-semibold">Save your report link</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
              Save this link so you can reopen your report. We don&rsquo;t email it automatically, and anyone
              with the link can open it.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CopyLinkButton url={successUrl} label="Copy private link" />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Order reference <span className="font-mono font-medium text-ink">{reference}</span>. If you lose the link,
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

          <Link href="/terms" className="mt-4 inline-block text-sm text-muted underline underline-offset-4 hover:text-wine">
            Terms &amp; refunds
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
