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
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-7 md:px-8 md:pb-24 md:pt-16">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl leading-none tracking-[-0.02em] md:text-6xl">
              Create your free preview
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Enter a name or nickname, birth date, and birth city for each person. You can continue if you
              don&rsquo;t know the exact birth time.
            </p>
          </div>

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
