import { Collection } from "@/components/Collection";
import Link from "next/link";
import { BirthdayReading } from "@/components/BirthdayReading";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ChartContrast } from "./ChartContrast";
import { readingCopy } from "@/lib/reading-copy";
import { sceneKeys, scenes, type Scene } from "@/lib/scenes";
import { Track } from "@/components/Track";
import { PRODUCT } from "@/lib/config";
import { getSample } from "@/lib/sample";

const faqs = [
  [
    "What can I see for free?",
    "Start with two birthdays for a Sun sign type and a shareable card. Add birth cities for two scores from your full charts. Both steps are free.",
  ],
  [
    "What if I don’t know a birth time?",
    "Leave it blank. For the chart preview we use local noon and compare the start and end of the day. We flag placements that may change and leave out unknown rising signs.",
  ],
  [
    "How is the reading written?",
    "The birthday reading pairs your approximate Sun signs with one of 78 stories. Your type comes from the distance between the signs and their elements. With birth cities we check six themes and score the ones with matching chart angles. When the scores span at least 12 points, we show the highest and lowest. For smaller gaps we show the two leading themes. For the full comparison, we calculate planetary positions and angles from birth details and generate the text automatically. Astrology is a prompt for reflection and entertainment. Only the other person can tell you how they feel.",
  ],
  [
    "How private is this?",
    "The birthday reading runs in this browser. The free card shows signs and a short reading. When you submit the detailed form, your details go to our server to calculate the charts. You can use nicknames. Keep your private report link safe.",
  ],
  [
    "What does the full report cost?",
    `The full reading costs ${PRODUCT.priceLabel} USD once, plus any tax shown at checkout. It includes a conversation starter or private writing prompt, advice for six themes, three chart contacts, three things to try and a four-page PDF. After payment, the report opens from your confirmation page, usually within a minute.`,
  ],
  [
    "What if I have trouble with an order?",
    `Email ${PRODUCT.supportEmail} within 14 days if your purchase is missing, fails to generate or differs materially from what you ordered. We’ll repair or replace it, or issue a refund if we can’t.`,
  ],
];

export function HomeReading({ initial, comparison }: { initial?: Scene; comparison?: boolean }) {
  const sample = getSample();
  return (
    <>
      <SiteHeader home />
      <Track event="landing_view" />
      <main className="relationship-home love-home">
        <BirthdayReading
          key={comparison ? "contrast" : (initial ?? "home")}
          initial={initial}
          comparison={comparison}
        >
          <section className="sample-duet" id="how-it-works">
            <div className="sample-guide" id="sample">
              <p className="eyebrow text-wine">How it works</p>
              <h2>Strong spark. <br />Hard to make up?</h2>
              <p>{readingCopy(sample.scores, "curious").moment}</p>
              <p>Two birthdays give Maya and Theo their Sun sign type. Adding their birth cities and times lets us compare the planets in both charts. Open either score to see which angles moved it.</p>
              <Link href="/sample">Read their full example →</Link>
            </div>
            <ChartContrast scores={sample.scores} first={sample.chartA.input.date} second={sample.chartB.input.date}
              dimensions={sample.report.dimensions} names={[sample.chartA.input.name, sample.chartB.input.name]} sample />
          </section>
        </BirthdayReading>
        <Collection />
        <section className="reading-faq question-list">
          <h2>What’s on your mind?</h2>
          {sceneKeys
            .filter((k) => k !== "curious")
            .map((k) => (
              <Link key={k} href={`/questions/${k}`}>
                {scenes[k].question} <span>→</span>
              </Link>
            ))}
          <Link href="/questions/contrast">
            Where do we click and clash? <span>→</span>
          </Link>
        </section>
        <section id="faq" className="reading-faq">
          <h2>Questions before you start</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <a className="mt-8 inline-block text-sm text-wine underline underline-offset-4" href="#reading">
            Try two birthdays ↑
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
