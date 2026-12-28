import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { OPERATOR, PRODUCT, retention } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Between Stars handles birth details, payment information and report links.",
};

export default function PrivacyPage() {
  const support = PRODUCT.supportEmail;
  const policy = retention();

  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <p className="eyebrow text-wine">Privacy</p>
          <h1 className="mt-5 font-serif text-5xl leading-none md:text-6xl">A short, honest policy.</h1>
          <p className="mt-5 text-xs uppercase tracking-[0.18em] text-muted">Last updated 28 December 2026</p>

          <div className="report-prose mt-10 text-sm leading-7 text-ink/80">
            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Who is responsible</h2>
            <p>
              {OPERATOR.name
                ? `${OPERATOR.name}${OPERATOR.address ? `, ${OPERATOR.address}` : ""}, trading as Between Stars, is the controller`
                : "Between Stars is the controller"}{" "}
              of the birth details and report data described here. For privacy questions, access requests or
              deletion, contact{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${support}`}>
                {support}
              </a>
              .
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">What we collect</h2>
            <p>
              Your star portrait, birthday reading, moon match and personality quiz run on your device. If you choose “Remember my birthday”, your browser stores the date on this device until you choose “Forget birthday” or clear site data. Your browser can reuse the two-person birthdays in this tab for
              the moon match, birthday reading and detailed form. Free cards show the reading without names, birth dates or individual answers.
              We count which reading topics people choose and whether they start or finish the reading.
              We count tool visits, starts, Sun sign type results and card shares or downloads. Type counts are aggregated by day. Birthdays and individual quiz answers are excluded from analytics.
            </p>
            <p>
              To calculate a synastry report we collect two names or nicknames, an optional relationship context, two birth dates, two birth
              times (or a note that the time is unknown), and two birth cities. We use the city to derive
              coordinates and the historical time zone. An email address is optional: if you give one at
              checkout, we use it only to help recover your report link and for support. The payment
              provider also collects one for your receipt.
            </p>
            <p>
              If you enter another person&apos;s birth details, you confirm at checkout that you have their
              permission to use them for this report. We use those details only to calculate and deliver the
              report, do not contact that person, and do not need their email address. The other person can
              ask us to delete their details by contacting us with the report link or enough information to
              locate the order.
            </p>
            <p>
              Our hosting provider may record request metadata such as IP address, user agent and request
              path for security and reliability. A request path can include your private report token.
              Access to those logs is limited to the operator and they are kept only as long as needed for
              security and troubleshooting.
            </p>
            <p>
              Site analytics records a browser’s first visit each day, its approximate country from the
              network connection, referring domain, campaign tag, device category, entry page type and
              steps such as opening or submitting the preview form. A random daily browser ID stored
              locally is hashed on the server to count repeat activity once per day. These analytics
              records do not include full IP addresses, birth details, or private link tokens.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Why we use it, and on what basis</h2>
            <p>
              We use birth details to calculate the charts, generate your report, deliver your download and
              respond to support requests. Under the GDPR and similar laws, this processing is necessary to
              perform our contract with you. Security logging and aggregate counters rely on our legitimate
              interest in keeping the service reliable and preventing abuse. Where we ask for consent, you
              can withdraw it at any time.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Payments</h2>
            <p>
              Payments are processed by Waffo Pancake, which acts as the Merchant of Record. Waffo collects
              and processes your payment details, billing information and email address, and handles tax
              collection and receipts under its own privacy policy. We receive limited order information
              such as the order reference, status, amount and currency. We do not receive or store your full
              card number.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Report links</h2>
            <p>
              Report links use a long random token and are not listed publicly. Anyone with the link can
              open the report, so treat it as private. The share card can show names, theme, score and the
              two-chart map, but never birth dates, birth times, birth cities or contact details.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">AI-assisted writing</h2>
            <p>
              If an AI model is used to help write the interpretation, the calculated placements, aspects
              and scores are sent to the model provider as structured data. Names, birth dates, birth
              cities, report tokens and payment details are not sent. The model does not calculate the
              chart. Where no model is configured, the report is written from templates on our own server.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Who we share data with</h2>
            <p>
              We share data only with providers that help us run the service: our hosting provider, Waffo
              for payments, and optionally an AI model provider for interpretation. We do not sell or rent
              personal data, and we do not use it for advertising. We may disclose data if required by law
              or to protect the service and its users.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">How long we keep it</h2>
            <p>
              We apply a fixed retention schedule rather than keeping everything indefinitely. Unpaid
              previews and abandoned checkouts are deleted after {policy.previewDays} days. Delivered or
              closed orders, including birth details and the private report, are deleted after{" "}
              {policy.paidDays} days unless you ask us to delete them sooner. Webhook delivery records are
              kept for {policy.webhookDays} days. Visit details are kept for {policy.visitorDays} days
              and aggregate event counts for {policy.eventDays} days. A daily cleanup job enforces
              these periods.
            </p>
            <p>
              When you ask for deletion, we remove the order record and the birth details it contains. We
              may keep a minimal record of the transaction where required for accounting, tax or fraud
              prevention, and Waffo retains payment records under its own legal obligations. Aggregate
              counters contain no names, birth details, IP addresses or tokens.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Your rights</h2>
            <p>
              Depending on where you live, you may have the right to access, correct, export or delete your
              personal data, to object to or restrict certain processing, and to withdraw consent. To use
              any of these rights, email{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${support}`}>
                {support}
              </a>
              . We will respond within the time required by applicable law. If you are the person whose birth
              details were entered by someone else, you can use the same address to ask for access or
              deletion; include the report link or enough information for us to find the order. You may also
              complain to your local data protection authority.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Security and transfers</h2>
            <p>
              We use HTTPS, unguessable report tokens and access controls on the server. The operator area is
              password-protected and excluded from search engines. No service is perfectly secure, but we
              keep the data we hold to the minimum the report needs. Our providers may process data in other
              countries using contractual safeguards required by applicable law.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Cookies and local storage</h2>
            <p>
              We do not use advertising cookies or third-party trackers. We use a small amount of local
              browser storage to keep your form draft while you move between pages. The daily oracle stores the date, symbol and prompt number
              in your browser. A new draw replaces the previous one. Weekly invitations encode choices in the
              part of the link after the # sign. Anyone with that link can see the included choices.
              The operator console uses
              an HTTP-only session cookie for administrator sign-in. Site analytics uses a random daily
              browser ID to count visits and activity within each day. The server keeps the hashed ID
              and visit record for {policy.visitorDays} days.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Children</h2>
            <p>
              The service is intended for adults. Do not submit birth details for a child, and do not use the
              service if you are below the age at which you can enter a binding contract where you live.
            </p>

            <h2 className="mt-8 font-serif text-2xl leading-tight text-ink">Changes</h2>
            <p>
              We may update this policy as the service changes. The version in effect when you place an
              order applies to that order. See also our{" "}
              <Link className="text-wine underline decoration-wine/30 underline-offset-4" href="/terms">
                Terms
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
