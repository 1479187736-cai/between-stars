import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StarChart } from "@/components/StarChart";
import { Track } from "@/components/Track";
import { getSample } from "@/lib/sample";
import { PRODUCT } from "@/lib/config";
import { Reveal, MaskedText, TiltCard } from "@/components/Motion";
import {
  DoodleArrow,
  DoodleAsterisk,
  DoodleCheck,
  DoodleCircle,
  DoodleConstellation,
  DoodleFlourish,
  DoodleHeart,
  DoodleStar,
  DoodleSquiggle,
} from "@/components/Doodles";

function Check() {
  return (
    <DoodleCheck className="mt-1 h-4 w-4 shrink-0 text-wine" />
  );
}

const dimensions = [
  ["Emotional connection", "How safely you can be seen, soothed and read."],
  ["Communication", "The rhythm of words, silence and repair."],
  ["Attraction", "What pulls you in — and what keeps it alive."],
  ["Intimacy", "How close feels good, and when it feels like too much."],
  ["Conflict repair", "What happens after the spark turns into friction."],
  ["Long-term rhythm", "The practical weather of a shared future."],
];

const faqs = [
  {
    q: "What do I actually receive?",
    a: "A private online report and a designed 4-page PDF: how you each show care, where you might misread each other, three things to try together, six scored dimensions, three defining aspects, and a share card. You can download the PDF immediately.",
  },
  {
    q: "Is this written by a human astrologer?",
    a: "No. The chart positions and aspects are calculated from real ephemeris data, and the report text is composed automatically from those calculations. It is not a personal consultation, and no one reads your birth details by hand.",
  },
  {
    q: "What information do I need?",
    a: "A name or nickname, birth date, birth time and birth city for each person. We handle the coordinates and time zone for you. No account is required.",
  },
  {
    q: "What if I don't know the birth time?",
    a: "You can continue. We use noon as a neutral placeholder and clearly limit anything that depends on an exact minute, such as rising signs and houses. We never present a guessed rising sign as fact.",
  },
  {
    q: "Is this a subscription?",
    a: `No. It is a one-time ${PRODUCT.priceLabel} purchase. There is no recurring charge, no dashboard and no upsell after checkout.`,
  },
  {
    q: "How fast is delivery?",
    a: "The report is generated after payment, usually in under a minute. The online report page and PDF download appear immediately on the confirmation page.",
  },
  {
    q: "Is this a prediction?",
    a: "No. The chart positions and aspects are calculated from real ephemeris data, but the interpretation is a symbolic reading for entertainment and self-reflection. It does not predict breakups, affairs, marriage or any specific event.",
  },
];

export default function HomePage() {
  const sample = getSample();
  const report = sample.report;

  return (
    <>
      <SiteHeader />
      <Track event="landing_view" />
      <main className="relative">
        {/* ============================================================ HERO */}
        <section className="relative overflow-hidden border-b border-ink/10">
          {/* floating accent doodles — decoration only */}
          <DoodleStar
            className="pointer-events-none absolute left-[5%] top-28 hidden h-7 w-7 text-gold animate-floaty [--r:-14deg] md:block"
          />
          <DoodleConstellation
            className="pointer-events-none absolute right-[6%] top-16 hidden h-16 w-24 text-wine/30 animate-floaty [--r:9deg] md:block"
          />
          <DoodleAsterisk
            className="pointer-events-none absolute bottom-24 left-[12%] hidden h-6 w-6 text-ink/15 animate-floaty [--r:20deg] lg:block"
          />
          <div className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full border border-ink/[0.06]" />
          <div className="pointer-events-none absolute -right-24 top-28 h-[22rem] w-[22rem] rounded-full border border-gold/20" />

          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:pb-28 md:pt-24">
            {/* copy */}
            <div>
              <p
                className="eyebrow text-wine animate-fadeUp [animation-delay:60ms]"
              >
                A private reading for two
              </p>
              <h1 className="mt-6 max-w-2xl font-serif text-[3.5rem] leading-[0.95] tracking-[-0.025em] text-ink sm:text-[4.6rem] md:text-[5.4rem]">
                <span className="block">
                  <MaskedText autoplay text="Two charts." />
                </span>
                <span className="block">
                  <MaskedText autoplay text="One deeper" delay={140} />
                </span>
                <span className="block">
                  <MaskedText
                    autoplay
                    text="connection."
                    delay={280}
                    className="doodle-underline italic text-wine"
                  />
                  <DoodleSquiggle className="mt-1 h-3 w-28 text-wine/60" />
                </span>
              </h1>
              <p
                className="mt-8 max-w-lg text-[1.02rem] leading-8 text-muted animate-fadeUp [animation-delay:420ms]"
              >
                See how the two of you express affection, where you tend to misread each other, and what to
                try next — written as a clear, private reading you can keep.
              </p>
              <div
                className="mt-9 flex flex-col gap-3 sm:flex-row animate-fadeUp [animation-delay:540ms]"
              >
                <Link
                  href="/create"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine"
                >
                  Explore your connection
                  <DoodleArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/sample"
                  className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine"
                >
                  View sample report
                </Link>
              </div>
              <p
                className="mt-5 text-[0.68rem] uppercase tracking-[0.16em] text-muted animate-fadeUp [animation-delay:640ms]"
              >
                Instant PDF · Launch price {PRODUCT.priceLabel} · No subscription
              </p>
            </div>

            {/* report mock with subdued cursor tilt */}
            <div className="relative mx-auto w-full max-w-[430px]">
              <TiltCard className="relative [animation-delay:300ms]">
                <div className="absolute -left-5 top-8 hidden h-[92%] w-[92%] rotate-[-4deg] border border-ink/10 bg-paper/60 md:block" />
                <div className="absolute -right-4 top-3 hidden h-[95%] w-[94%] rotate-[3deg] border border-ink/10 bg-paper/80 md:block" />
                <div className="relative border border-ink/10 bg-paper p-6 shadow-card md:p-8">
                  <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                    <span className="font-serif text-sm tracking-[0.16em]">BETWEEN STARS</span>
                    <span className="text-[0.58rem] uppercase tracking-[0.18em] text-muted">Private report</span>
                  </div>
                  <p className="mt-7 text-[0.58rem] uppercase tracking-[0.18em] text-wine">
                    Synastry · {report.scores.overall}/100
                  </p>
                  <p className="mt-3 font-serif text-[2.6rem] leading-none">
                    Maya <span className="italic text-wine">&amp;</span> Theo
                  </p>
                  <p className="mt-3 font-serif text-xl text-wine">{report.theme.title}</p>
                  <StarChart
                    chartA={sample.chartA}
                    chartB={sample.chartB}
                    aspects={sample.aspects}
                    score={report.scores.overall}
                    className="mx-auto mt-2 w-full max-w-[300px]"
                  />
                  <div className="flex items-center justify-between border-t border-ink/10 pt-4 text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                    <span>4 pages · PDF</span>
                    <span>Instant delivery</span>
                  </div>
                </div>
              </TiltCard>

              {/* floating stickers */}
              <div className="absolute -bottom-5 -right-3 rotate-[-6deg] border border-wine/20 bg-cream px-4 py-2 text-[0.58rem] uppercase tracking-[0.18em] text-wine shadow-sm animate-floaty [--r:-6deg] md:-right-8">
                Real chart calculations
              </div>
              <DoodleHeart className="absolute -left-2 top-6 hidden h-6 w-6 text-wine/50 animate-floaty [--r:12deg] md:block" />
              <DoodleStar className="absolute -right-1 bottom-16 hidden h-5 w-5 text-gold animate-floaty [--r:-20deg] md:block" />
            </div>
          </div>
        </section>

        {/* ============================================== MANIFESTO PULL-QUOTE */}
        <section className="border-b border-ink/10 bg-paper">
          <div className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-28">
            <Reveal>
              <div className="relative">
                <DoodleAsterisk className="absolute -left-3 -top-4 h-8 w-8 text-gold/50 md:-left-10" />
                <p className="text-center font-serif text-4xl leading-[1.08] tracking-[-0.015em] md:text-6xl">
                  <MaskedText text="A relationship is not a verdict." />
                  <br />
                  <span className="italic text-wine">
                    <MaskedText text="It's a weather system." delay={200} />
                  </span>
                </p>
                <div className="mx-auto mt-8 flex max-w-3xl justify-center">
                  <DoodleSquiggle className="h-3 w-40 text-wine/40" />
                </div>
              </div>
            </Reveal>

            <div className="mx-auto mt-14 grid max-w-4xl gap-6 text-sm leading-7 text-muted sm:grid-cols-3">
              <Reveal delay={80}>
                <p>
                  We look at the actual geometry between your charts — not just sun signs — and translate it
                  into patterns you can recognize in daily life.
                </p>
              </Reveal>
              <Reveal delay={180}>
                <p>
                  The writing is warm but specific. No cosmic threats. No “you will marry this person.”
                  Just a clearer view of the dynamic.
                </p>
              </Reveal>
              <Reveal delay={280}>
                <p>
                  One report, one price, no account. You can read it in ten minutes and come back to it for
                  months.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* =========================================================== SAMPLE */}
        <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24" id="sample">
          <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
            <Reveal>
              <div>
                <p className="eyebrow text-wine">A glimpse</p>
                <h2 className="mt-4 font-serif text-4xl leading-none md:text-5xl">
                  <MaskedText text="Read a real sample," />
                  <br />
                  <MaskedText text="not a teaser." delay={120} />
                </h2>
                <p className="mt-6 max-w-sm text-sm leading-7 text-muted">
                  The sample uses the same calculation engine and the same report structure. Open it, read it,
                  download the PDF — no payment required.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/sample"
                    className="inline-flex items-center justify-center rounded-full border border-ink/20 px-6 py-3 text-[0.68rem] uppercase tracking-[0.16em] transition-colors hover:border-wine hover:text-wine"
                  >
                    Open sample report
                  </Link>
                  <a
                    href="/api/sample/pdf"
                    className="inline-flex items-center justify-center rounded-full px-6 py-3 text-[0.68rem] uppercase tracking-[0.16em] text-wine underline decoration-wine/30 underline-offset-4 transition-colors hover:decoration-wine"
                  >
                    Download sample PDF
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120} variant="fade">
              <div className="relative border border-ink/10 bg-paper p-7 shadow-card md:p-10">
                <DoodleFlourish className="absolute -right-3 -top-4 h-8 w-24 text-gold/40" />
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.18em] text-muted">Sample · Maya &amp; Theo</p>
                    <p className="mt-3 font-serif text-3xl leading-none">{report.theme.title}</p>
                  </div>
                  <span className="font-serif text-5xl leading-none text-wine">{report.scores.overall}</span>
                </div>
                <p className="mt-5 text-sm leading-7 text-muted">{report.theme.summary}</p>
                <div className="mt-7 grid gap-6 border-t border-ink/10 pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">A strength</p>
                    <p className="mt-2 text-sm leading-6">{report.aspects[0]?.gift}</p>
                  </div>
                  <div>
                    <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">Worth noticing</p>
                    <p className="mt-2 text-sm leading-6">{report.aspects[1]?.friction ?? report.aspects[0]?.friction}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===================================================== HOW IT WORKS */}
        <section className="border-y border-ink/10 bg-paper" id="how-it-works">
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
            <div className="mb-14 max-w-2xl">
              <Reveal>
                <p className="eyebrow text-wine">How it works</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-4 font-serif text-4xl leading-none md:text-5xl">
                  <MaskedText text="Three quiet steps." />
                </h2>
              </Reveal>
            </div>
            <div className="grid gap-10 md:grid-cols-3 md:gap-8">
              {[
                ["01", "Two birth moments", "Add a name, date, time and city for each person. If the birth time is unknown, continue — we will say what that changes."],
                ["02", "A free first look", "See the relationship theme, one real strength and one pattern worth noticing. No signup, no blur."],
                ["03", "Unlock the full reading", `Pay ${PRODUCT.priceLabel} once. The full 4-page PDF and private online report appear as soon as generation finishes.`],
              ].map(([num, title, body], i) => (
                <Reveal key={num} delay={i * 110}>
                  <div
                    className={`border-t border-ink/15 pt-5 ${
                      i === 1 ? "md:translate-y-7" : i === 2 ? "md:translate-y-3" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <p className="font-serif text-5xl text-wine/80 md:text-6xl">{num}</p>
                      {i === 0 && <DoodleCircle className="h-8 w-8 text-gold/40" />}
                      {i === 1 && <DoodleStar className="h-6 w-6 text-gold" />}
                      {i === 2 && <DoodleHeart className="h-6 w-6 text-wine/50" />}
                    </div>
                    <h3 className="mt-3 font-serif text-2xl">{title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================== INSIDE THE REPORT */}
        <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <div className="grid gap-12 md:grid-cols-[0.75fr_1.25fr] md:gap-20">
            <Reveal>
              <div>
                <p className="eyebrow text-wine">Inside the report</p>
                <h2 className="mt-4 font-serif text-4xl leading-none md:text-5xl">
                  <MaskedText text="A full reading," />
                  <br />
                  <MaskedText text="not a horoscope." delay={120} />
                </h2>
                <p className="mt-6 max-w-sm text-sm leading-7 text-muted">
                  Three clear answers: how you show care, where you might misread each other, and what to try
                  next. Set in four designed pages.
                </p>
              </div>
            </Reveal>
            <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {dimensions.map(([title, body], i) => (
                <Reveal key={title} delay={(i % 2) * 90 + Math.floor(i / 2) * 60}>
                  <div
                    className={`border-t border-ink/15 pt-4 ${
                      i % 2 === 1 ? "md:translate-y-6" : ""
                    }`}
                  >
                    <h3 className="font-serif text-xl">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-14 grid gap-4 border-t border-ink/15 pt-10 sm:grid-cols-3">
            {[
              ["Where you might misread each other", "The strongest cross-chart contacts, with the gift and the friction stated plainly."],
              ["Three things to try together", "Small, concrete prompts for the next few weeks — not vague advice."],
              ["A share card", "Names, theme and score only. No birth data. Share only if you want to."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 100}>
                <div>
                  <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ========================================================== CTA BAND */}
        <section className="border-y border-ink/10 bg-ink text-cream">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1fr_0.8fr] md:items-center md:px-8 md:py-24">
            <Reveal>
              <div>
                <p className="eyebrow text-gold">One report. One price.</p>
                <h2 className="mt-4 font-serif text-5xl leading-none md:text-6xl">
                  <MaskedText text={`${PRODUCT.priceLabel}, once.`} />
                </h2>
                <p className="mt-5 max-w-md text-sm leading-7 text-cream/65">
                  No subscription, no account, no upsell. If the report does not feel useful, contact us within
                  7 days and we will make it right.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120} variant="fade">
              <div className="relative border border-cream/15 p-7 md:p-9">
                <DoodleStar className="absolute -right-2 -top-3 h-6 w-6 text-gold/60" />
                <ul className="space-y-3.5 text-sm">
                  {[
                    "Private online report",
                    "Designed 4-page PDF",
                    "Six scored dimensions",
                    "Three defining aspects",
                    "Three practical actions",
                    "Share card (no birth data)",
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <Check />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/create"
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] text-ink transition-colors hover:bg-gold hover:text-cream"
                >
                  Explore your connection
                  <DoodleArrow className="h-3.5 w-3.5" />
                </Link>
                <p className="mt-4 text-center text-[0.6rem] uppercase tracking-[0.16em] text-cream/45">
                  Instant delivery · No subscription
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ============================================================== FAQ */}
        <section className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24" id="faq">
          <Reveal>
            <p className="eyebrow text-wine">FAQ</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="mt-4 font-serif text-4xl leading-none md:text-5xl">
              <MaskedText text="Honest answers." />
            </h2>
          </Reveal>
          <div className="mt-10 divide-y divide-ink/10 border-t border-ink/10">
            {faqs.map((item, i) => (
              <Reveal key={item.q} delay={i * 60} variant="fade">
                <details className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl md:text-2xl">
                    {item.q}
                    <span className="text-2xl text-wine transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <p className="mt-10 text-sm leading-7 text-muted">
              Still unsure? Email{" "}
              <a className="text-wine underline decoration-wine/30 underline-offset-4" href={`mailto:${PRODUCT.supportEmail}`}>
                {PRODUCT.supportEmail}
              </a>
              . We read every message.
            </p>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
