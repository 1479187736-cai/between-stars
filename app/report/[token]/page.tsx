import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StatusPoller } from "@/components/StatusPoller";
import { Track } from "@/components/Track";
import { appUrl } from "@/lib/config";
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
          <section className="mx-auto max-w-2xl px-5 py-16 md:px-8 md:py-24">
            <p className="eyebrow text-wine">Almost there</p>
            <h1 className="mt-5 break-words font-serif text-5xl leading-none md:text-6xl">
              {order.chartA.input.name} &amp; {order.chartB.input.name}
            </h1>
            <div className="mt-9 border border-ink/15 bg-paper p-7 md:p-9">
              <StatusPoller orderId={order.id} token={order.accessToken} initialStatus={order.status} />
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
