import Link from "next/link";
import { BirthdayReading } from "@/components/BirthdayReading";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ChartContrast } from "./ChartContrast";
import { readingCopy } from "@/lib/reading-copy";
import { journal } from "@/lib/journal";
import { DailyOracle } from "./DailyOracle";
import { WeeklyPrompt } from "./WeeklyQuestion";
import type { Scene } from "@/lib/scenes";
import { Track } from "@/components/Track";
import { PRODUCT } from "@/lib/config";
import { getSample } from "@/lib/sample";

const situations = [
  ["ex", "Why can’t I get over them?"],
  ["complicated", "Are we more than friends?"],
  ["again", "Why do we keep coming back?"],
];

function Discover() {
  return <>
    <section className="question-list" id="journal">
      <h2>What’s on your mind?</h2>
      <div className="question-columns">
        <div>
          <h3>About us <span>Free birthday readings</span></h3>
          {situations.map(([scene, title]) => (
            <Link key={scene} href={`/questions/${scene}`}>{title}<span aria-hidden="true">↗</span></Link>
          ))}
        </div>
        <div>
          <h3>About me <span>The Journal</span></h3>
          {journal.map(({ slug, title }) => (
            <Link key={slug} href={`/journal/${slug}`}>{title}<span aria-hidden="true">↗</span></Link>
          ))}
        </div>
      </div>
      <nav aria-label="More questions">
        <Link href="/questions/crush">My crush</Link>
        <Link href="/questions/together">We’re together</Link>
        <Link href="/questions/contrast">Where we click and clash</Link>
      </nav>
    </section>
    <WeeklyPrompt />
    <DailyOracle />
    <nav className="more-tools" id="discover" aria-label="More free tools">
      <Link href="/moon-match">Moon phase match ↗</Link>
      <Link href="/love-quiz">Love quiz ↗</Link>
      <Link href="/compatibility">Zodiac matches ↗</Link>
    </nav>
  </>;
}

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
    "We estimate your Sun signs from your birthdays. The space between the signs and their elements give you a relationship type. Add both birth cities to compare planetary angles across six themes. We use astrology as a starting point for reflection. Only the other person can tell you how they feel.",
  ],
  [
    "Why did I get these two scores?",
    "We compare themes with matching chart angles. If the highest and lowest scores are 12 or more points apart, we show that contrast. Otherwise we show the two highest scores. Open a score to see the angle that influenced it most and the full calculation.",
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
          discover={<Discover />}
        >
          <section className="sample-duet" id="how-it-works">
            <div className="sample-guide" id="sample">
              <p className="eyebrow text-wine">How it works</p>
              <h2>Strong spark. <br />Hard to make up?</h2>
              <p>{readingCopy(sample.scores, "curious").moment}</p>
              <p>Start with two birthdays to find your Sun sign pairing. Add your birth cities for two free scores. Maya and Theo also included their birth times.</p>
              <a href="#full-reading">See what’s in the full reading</a>
            </div>
            <ChartContrast scores={sample.scores} first={sample.chartA.input.date} second={sample.chartB.input.date}
              dimensions={sample.report.dimensions} names={[sample.chartA.input.name, sample.chartB.input.name]} sample />
          </section>
        </BirthdayReading>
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
