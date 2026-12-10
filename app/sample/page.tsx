import type { Metadata } from "next";
import { ReportView } from "@/components/ReportView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getSample } from "@/lib/sample";

export const metadata: Metadata = {
  title: "Sample report",
  description:
    "Read a complete Between Stars sample synastry report for Maya and Theo, and download the sample PDF.",
};

export default function SamplePage() {
  const sample = getSample();

  return (
    <>
      <SiteHeader />
      <div className="border-b border-ink/10 bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-4 text-center text-[0.65rem] uppercase tracking-[0.18em] text-muted md:px-8">
          This is a complete sample. Same engine, same structure, no payment required.
        </div>
      </div>
      <ReportView
        report={sample.report}
        chartA={sample.chartA}
        chartB={sample.chartB}
        aspects={sample.aspects}
        downloadUrl="/api/sample/pdf"
        sample
      />
      <SiteFooter />
    </>
  );
}
