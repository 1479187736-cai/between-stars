import { Collection } from "@/components/Collection";
import Link from "next/link";
import { BirthdayReading } from "@/components/BirthdayReading";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ChartContrast } from "./ChartContrast";
import { TypeIndex } from "./TypeIndex";
import { sceneKeys, scenes, type Scene } from "@/lib/scenes";
import { Track } from "@/components/Track";
import { PRODUCT } from "@/lib/config";
import { getSample } from "@/lib/sample";

const faqs = [
  [
    "What can I see for free?",
    "Start with two birthdays for a Sun sign type and a shareable card. Add birth cities for a two-chart type and two scores. Both steps are free.",
  ],
  [
    "What if I don’t know a birth time?",
    "Leave it blank. For the chart preview we use local noon and compare the start and end of the day. We flag placements that may change and leave out unknown rising signs.",
  ],
  [
    "How is the reading written?",
    "The birthday reading pairs your approximate Sun signs with one of 78 stories. The first type uses sign distance and elements. The chart type uses six scores. We compare the highest and lowest when they differ by 12 points or more; otherwise we show the two leading themes. For the full comparison, we calculate planetary positions and angles from birth details and generate the text automatically. Astrology is a prompt for reflection and entertainment. Only the other person can tell you how they feel.",
  ],
  [
    "How private is this?",
    "The birthday reading runs in this browser. The free card shows signs and a short reading. When you submit the detailed form, your details go to our server to calculate the charts. You can use nicknames. Keep your private report link safe.",
  ],
  [
    "What does the full report cost?",
    `The full reading costs ${PRODUCT.priceLabel} USD once, plus any tax shown at checkout. It includes all six relationship dimensions, three chart contacts, three things to try and a four-page PDF. After payment, the report opens from your confirmation page, usually within a minute.`,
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
      <SiteHeader home={!initial && !comparison} />
      <Track event="landing_view" />
      <main className="relationship-home">
        <BirthdayReading
          key={comparison ? "contrast" : (initial ?? "home")}
          initial={initial}
          comparison={comparison}
        >
          <section className="sample-duet" id="sample">
            <ChartContrast scores={sample.scores} sample />
            <div>
              <p className="eyebrow text-wine">12 relationship types</p>
              <h2>Which pair are you?</h2>
              <TypeIndex compact />
            </div>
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
