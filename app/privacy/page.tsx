import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PRODUCT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Between Stars handles birth details, payment information and report links.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Privacy</p>
          <h1 className="mt-5 font-serif text-5xl leading-none md:text-6xl">A short, honest policy.</h1>
          <div className="report-prose mt-10 text-sm leading-7 text-ink/80">
            <p>
              We collect only what a synastry report needs: two names or nicknames, two birth dates, two
              birth times (or a note that the time is unknown), and two birth cities. We use the city to
              derive coordinates and the historical time zone. We do not ask for an email address in order
              to deliver your report.
            </p>
            <p>
              We use this information to calculate the charts, generate your report, deliver your download,
              and respond to support requests. We do not sell it, rent it, or use it for advertising. Birth
              details are not written to application logs, and the share card contains only names, theme and
              score.
            </p>
            <p>
              Payments are processed by a third-party payment provider. We do not receive or store your full
              card details. The provider&apos;s own privacy policy applies to payment data.
            </p>
            <p>
              Report links use a long random token and are not listed publicly. Anyone with the link can open
              the report, so treat it as private. You can request deletion of a report and its birth details
              by emailing{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${PRODUCT.supportEmail}`}>
                {PRODUCT.supportEmail}
              </a>
              . We will delete the order record within a reasonable period, except where we must retain
              payment records for legal or accounting reasons.
            </p>
            <p>
              We use a small amount of local browser storage to keep your form draft while you move between
              pages. We do not use advertising cookies or third-party trackers. We keep simple aggregate
              counters (for example, how many previews were viewed or PDFs downloaded); these counters
              contain no names, no birth details, no IP addresses and no report tokens. Our hosting provider
              may record request metadata such as IP address, user agent and request path for security and
              reliability; a request path can include your private report token, and access to those logs is
              limited to the operator. We avoid logging full birth details.
            </p>
            <p>
              If an AI model is used to help write the interpretation, the calculated placements, aspects
              and scores are sent to the model provider as structured data. Names, birth dates, birth cities
              and payment details are not sent. The model does not calculate the chart. The report is for
              entertainment and self-reflection, not for medical, legal, financial or therapeutic decisions.
            </p>
            <p>
              Questions or deletion requests:{" "}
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
