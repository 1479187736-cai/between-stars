import { Collection } from "@/components/Collection";
import Link from "next/link";
import { BirthdayReading, SampleFocus } from "@/components/BirthdayReading";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StarChart } from "@/components/StarChart";
import { Track } from "@/components/Track";
import { CreateLink } from "@/components/CreateLink";
import { PRODUCT } from "@/lib/config";
import { getSample } from "@/lib/sample";
import { connection } from "next/server";

const faqs = [
  ["What can I see for free?", "Start with two birthdays for a Sun sign reading and a shareable card. Add nicknames and birth cities for a chart preview with one strength and one possible misunderstanding. Both steps are free."],
  ["What if I don’t know a birth time?", "Leave it blank. For the chart preview we use local noon and compare the start and end of the day. We flag placements that may change and leave out unknown rising signs."],
  ["How is the reading written?", "The birthday reading pairs your approximate Sun signs with one of 78 stories. The relationship themes also draw on the distance between your signs. For the full comparison, we calculate planetary positions and angles from birth details and generate the text automatically. Astrology is a prompt for reflection and entertainment. Only the other person can tell you how they feel."],
  ["How private is this?", "The birthday reading runs in this browser. The free card shows signs and a short reading. When you submit the detailed form, your details go to our server to calculate the charts. You can use nicknames. Keep your private report link safe."],
  ["What does the full report cost?", `The full reading costs ${PRODUCT.priceLabel} USD once, plus any tax shown at checkout. It includes all six relationship dimensions, three chart contacts, three things to try and a four-page PDF. After payment, the report opens from your confirmation page, usually within a minute.`],
  ["What if I have trouble with an order?", `Email ${PRODUCT.supportEmail} within 14 days if your purchase is missing, fails to generate or differs materially from what you ordered. We’ll repair or replace it, or issue a refund if we can’t.`],
];

export default async function HomePage() {
  await connection();
  const sample = getSample();
  const dimensions = sample.report.dimensions;
  return <>
    <SiteHeader home />
    <Track event="landing_view" />
    <main>
      <div className="night">
        <BirthdayReading />
      </div>
      <Collection />
      <section className="sample-spread" id="sample">
        <div className="sample-copy">
          <p className="eyebrow text-wine">Inside a full reading</p>
          <h2>Maya <em>&amp;</em> Theo</h2>
          <p className="mt-3 max-w-lg leading-7 text-muted">{sample.report.theme.summary}</p>
        </div>
        <SampleFocus dimensions={dimensions} />
        <Link className="text-sm font-medium text-wine underline underline-offset-4" href="/sample">Read their full report →</Link>
        <div className="sample-figure">
          <StarChart chartA={sample.chartA} chartB={sample.chartB} aspects={sample.aspects} score={sample.report.scores.overall} className="mx-auto w-full max-w-[436px]" />
        </div>
      </section>
      <section id="how-it-works" className="how-reading">
        <div>
          <div aria-hidden="true" className="phase-sequence"><i /><i /><i /><i /><i /></div>
          <h2>How it works</h2>
          <p>Start with two birthdays. For a deeper look, add your birth cities and optional times to compare both charts for free.</p>
          <p>The full reading explores six parts of your relationship, from first attraction to making up after an argument. Keep it online or download a four-page PDF for {PRODUCT.priceLabel} once.</p>
          <CreateLink className="sky-action">Get a free chart preview <span aria-hidden="true">→</span></CreateLink>
        </div>
      </section>
      <section id="faq" className="reading-faq">
        <h2>Questions before you start</h2>
        {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <a href="#reading" className="mt-8 inline-block text-sm font-medium text-wine underline underline-offset-4">Try two birthdays ↑</a>
      </section>
    </main>
    <SiteFooter />
  </>;
}
