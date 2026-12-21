import type { Metadata } from "next";
import { CreateLink } from "@/components/CreateLink";
import { ReportView } from "@/components/ReportView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Track } from "@/components/Track";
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
      <Track event="sample_view" />
      <div className="border-b border-ink/10 bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-4 text-center text-micro uppercase tracking-[0.18em] text-muted md:px-8">
          This is a complete sample. Same engine, same structure, no payment required.
          <CreateLink className="ml-3 inline-block text-wine underline underline-offset-4">
            Create your free preview
          </CreateLink>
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
      <div className="border-t border-ink/10 bg-cream px-5 py-8 text-center">
        <CreateLink className="inline-flex rounded-full bg-ink px-6 py-3 text-sm text-cream hover:bg-wine">
          Get your free preview
        </CreateLink>
      </div>
      <SiteFooter />
    </>
  );
}
