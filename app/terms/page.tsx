import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PRODUCT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for buying and using a Between Stars synastry report.",
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Terms</p>
          <h1 className="mt-5 font-serif text-5xl leading-none md:text-6xl">The practical version.</h1>
          <div className="report-prose mt-10 text-sm leading-7 text-ink/80">
            <p>
              Between Stars sells a one-time digital synastry report for {PRODUCT.priceLabel}. The purchase
              includes access to a private online report, a PDF download, and a share card. There is no
              subscription and nothing renews automatically.
            </p>
            <p>
              You must be old enough to enter a binding contract in your jurisdiction. You are responsible
              for the accuracy of the birth details you provide. If a birth time is unknown, the report will
              say so and will limit time-dependent claims; we do not guarantee the accuracy of a guessed
              rising sign.
            </p>
            <p>
              The report is for entertainment and self-reflection. It is not a prediction of specific events
              and is not medical, legal, financial, psychological or relationship advice. You remain
              responsible for your own decisions.
            </p>
            <p>
              Because the report is generated digitally and delivered immediately, refunds are handled case
              by case. If the report was not delivered, failed to generate, or clearly does not match the
              details you entered, contact us within 7 days and we will make it right, including a refund
              where appropriate.
            </p>
            <p>
              You may use the report for personal, non-commercial purposes. You may share the share card and
              quote short excerpts. You may not resell the report, remove attribution, or use it to train a
              competing model without written permission.
            </p>
            <p>
              We may update these terms and the product over time. The version that applies to your purchase
              is the version in effect when you bought it. Questions:{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${PRODUCT.supportEmail}`}>
                {PRODUCT.supportEmail}
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
