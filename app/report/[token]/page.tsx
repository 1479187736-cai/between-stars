import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StatusPoller } from "@/components/StatusPoller";
import { Track } from "@/components/Track";
import { appUrl, PRODUCT } from "@/lib/config";
import { getOrderByToken } from "@/lib/store";

export const metadata: Metadata = {
  title: "Your private report",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = getOrderByToken(token);
  if (!order) notFound();

  if (order.status !== "ready" || !order.report) {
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
                reportName={`${order.chartA.input.name} & ${order.chartB.input.name}`}
                supportHref={`mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent(`Report help — ${order.id.slice(0, 8).toUpperCase()}`)}`}
              />
            </div>
          </section>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <Track event="report_view" />
      <ReportView
        report={order.report}
        chartA={order.chartA}
        chartB={order.chartB}
        aspects={order.topAspects}
        downloadUrl={`/api/reports/${token}/pdf`}
        shareUrl={`/api/reports/${token}/share`}
        storyUrl={`/api/reports/${token}/share?format=story`}
        sharePageUrl={`${appUrl()}/report/${token}`}
      />
      <SiteFooter />
    </>
  );
}
