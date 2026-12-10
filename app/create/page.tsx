import type { Metadata } from "next";
import { BirthForm } from "@/components/BirthForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Track } from "@/components/Track";
import { PRODUCT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Create your report",
  description:
    "Enter two birth moments and see a free synastry preview. Unlock the full 4-page report for one-time $9.90.",
};

export default function CreatePage() {
  return (
    <>
      <SiteHeader />
      <Track event="create_view" />
      <main className="bg-cream">
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
          <div className="max-w-3xl">
            <p className="eyebrow text-wine">Start with two ordinary facts</p>
            <h1 className="mt-5 font-serif text-5xl leading-[0.95] tracking-[-0.02em] md:text-7xl">
              When and where
              <br />
              you arrived.
            </h1>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-8 text-muted">
              Add each person&apos;s birth date, time and city. We handle the coordinates and the historical
              time zone. Your free preview shows the theme and one real strength; the full report explains
              how you express care, where you might misread each other, and what to talk about.
            </p>
          </div>

          <div className="mt-12 md:mt-16">
            <BirthForm />
          </div>

          <div className="mt-10 grid gap-4 border-t border-ink/15 pt-6 text-xs leading-6 text-muted sm:grid-cols-3">
            <p>
              <span className="text-wine">Privacy.</span> We collect only what the report needs. Birth
              details are not shown on the share card or in logs.
            </p>
            <p>
              <span className="text-wine">No account.</span> Your report is accessed through a private,
              unguessable link.
            </p>
            <p>
              <span className="text-wine">No subscription.</span> One payment, one report. Nothing renews.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
