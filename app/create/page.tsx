import type { Metadata } from "next";
import { ReadingSky } from "@/components/ReadingSky";
import { BirthForm } from "@/components/BirthForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Track } from "@/components/Track";
import { PRODUCT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Free birth chart comparison",
  description:
    `Compare two birth charts for free. The full relationship reading is an optional one-time ${PRODUCT.priceLabel} USD purchase.`,
};

export default function CreatePage() {
  return (
    <>
      <SiteHeader />
      <Track event="create_view" />
      <main className="chart-page">
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-7 md:px-8 md:pb-24 md:pt-16">
          <div className="chart-intro max-w-3xl">
            <ReadingSky />
            <h1 className="font-serif text-4xl leading-none tracking-[-0.02em] md:text-6xl">
              See where you click and clash
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Get two free scores from your birth charts. Add both birth cities so we can use local time. Birth times and nicknames are optional.
            </p>
          </div>

          <p className="mt-3 text-sm leading-6 text-muted">
            Missing a city? Try <a className="text-wine underline underline-offset-4" href="/relationships#reading">two birthdays</a> or{" "}
            <a className="text-wine underline underline-offset-4" href="/compatibility">just your signs</a>.
          </p>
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
