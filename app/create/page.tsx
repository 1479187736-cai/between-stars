import type { Metadata } from "next";
import { BirthForm } from "@/components/BirthForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Track } from "@/components/Track";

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
      <main className="chart-page">
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-7 md:px-8 md:pb-24 md:pt-16">
          <div className="chart-intro max-w-3xl">
            <h1 className="font-serif text-4xl leading-none tracking-[-0.02em] md:text-6xl">
              Compare your birth charts
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Add a nickname and birth city for each of you. We’ll show you a strength and a possible misunderstanding for free. Birth times are optional.
            </p>
          </div>

          <a className="mt-4 inline-block text-sm text-wine underline underline-offset-4" href="/#reading">Only know their birthday? Try the Sun sign reading</a>
          <div className="mt-7 md:mt-10">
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
