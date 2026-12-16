import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { OPERATOR, PRODUCT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for buying and using a Between Stars synastry report.",
};

export default function TermsPage() {
  const support = PRODUCT.supportEmail;

  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Terms</p>
          <h1 className="mt-5 font-serif text-5xl leading-none md:text-6xl">The practical version.</h1>
          <p className="mt-5 text-xs uppercase tracking-[0.18em] text-muted">Last updated 15 December 2026</p>

          <div className="report-prose mt-10 text-sm leading-7 text-ink/80">
            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">1. What you are buying</h2>
            <p>
              Between Stars sells a one-time digital synastry report for {PRODUCT.priceLabel} (USD). The
              purchase includes access to a private online report, a PDF download and a share card. There is
              no subscription, no account and nothing renews automatically.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">2. Who you are buying from</h2>
            <p>
              {OPERATOR.name
                ? `Between Stars is operated by ${OPERATOR.name}${OPERATOR.address ? `, ${OPERATOR.address}` : ""}.`
                : "Between Stars is the trading name of the seller of this report."}{" "}
              You can reach us at{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${support}`}>
                {support}
              </a>
              . This is also the address for refunds, privacy requests and any complaint about your order.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">3. Payment, taxes and receipts</h2>
            <p>
              Payments are processed by Waffo Pancake, which acts as the Merchant of Record for the
              transaction. Waffo handles the card or wallet charge, collects and remits applicable sales
              tax, VAT or GST, and issues the receipt. We do not receive or store your full payment details.
              Your bank or card statement may show Waffo or a related payment descriptor.
            </p>
            <p>
              The price is shown in US dollars. Tax may be added at checkout based on your billing location;
              the total you will pay is displayed before you confirm the payment. Waffo&apos;s own terms and
              privacy policy also apply to the payment itself.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">4. Delivery</h2>
            <p>
              The report is generated after payment is confirmed and is usually available within about a
              minute. It is delivered through a private link containing a long random token. Keep that link:
              anyone who has it can open the report. If the report does not appear, contact us and we will
              finish it or refund you.
            </p>

            <h2 id="refunds" className="mt-8 scroll-mt-24 font-serif text-2xl leading-tight text-ink">
              5. Refunds and your right to withdraw
            </h2>
            <p>
              If the report was not delivered, failed to generate, or is materially different from what you
              paid for, contact us within 14 days of purchase and we will repair or replace it, or refund
              you where that is not possible.
            </p>
            <p>
              Where consumer law gives you a 14-day right to withdraw from a distance purchase, you ask us
              to begin delivery immediately and acknowledge that you lose that right once the digital report
              has been made available to you. At checkout you give this consent with a separate checkbox; we
              record the time and the version of these terms so the consent can be verified. This does not
              affect your rights where the report is faulty, not as described, or never delivered.
            </p>
            <p>
              Refunds are issued to the original payment method through Waffo. Bank processing times vary.
              If you believe a charge is wrong, please contact us first; we will try to resolve it faster
              than a chargeback.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">6. Your birth details</h2>
            <p>
              You are responsible for the accuracy of the names, dates, times and places you enter. If a
              birth time is unknown, tell us; the report will say so and will limit time-dependent claims.
              We do not guarantee the accuracy of a guessed rising sign or other time-sensitive placement.
            </p>
            <p>
              If you enter another person&apos;s birth details, you confirm at checkout that you have their
              permission to use them for this report. We use those details only to calculate and deliver the
              report. We do not contact that person, do not need their email address, and do not use their
              details for advertising. If they ask us to delete the data, we will do so; they can contact us
              with the report link or enough information to locate the order.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">7. Entertainment, not advice</h2>
            <p>
              The report is for entertainment and self-reflection. It is not a prediction of specific
              events and is not medical, legal, financial, psychological or relationship advice. You remain
              responsible for your own decisions and for how you use the reading.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">8. Licence and acceptable use</h2>
            <p>
              You may use your report for personal, non-commercial purposes. You may share the share card
              and quote short excerpts. You may not resell the report, remove attribution, publish it in
              full, or use it to train a competing model without written permission.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">9. Liability</h2>
            <p>
              We provide the report with reasonable care, but we do not promise that it will meet every
              expectation or produce a particular outcome. To the extent permitted by law, our total
              liability for a claim relating to an order is limited to the amount you paid for that order.
              Nothing in these terms excludes liability that cannot lawfully be excluded, including for
              death or personal injury caused by negligence, fraud, or your mandatory consumer rights.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">10. Privacy</h2>
            <p>
              How we handle birth details, report links and payment data is described in our{" "}
              <Link className="text-wine underline decoration-wine/30 underline-offset-4" href="/privacy">
                Privacy Policy
              </Link>
              .
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">11. Changes and governing law</h2>
            <p>
              We may update these terms and the product over time. The version that applies to your
              purchase is the version in effect when you bought it. These terms are governed by the laws
              applicable at the seller&apos;s principal place of business, without removing any mandatory
              consumer protection available where you live.
            </p>
            <p>
              Questions, refunds or complaints:{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${support}`}>
                {support}
              </a>
              . We aim to reply within three business days.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
