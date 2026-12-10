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
  DoodleCircle,
  DoodleConstellation,
  DoodleFlourish,
  DoodleHeart,
  DoodleStar,
  DoodleSquiggle,
} from "@/components/Doodles";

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
  const dims = report.dimensions;
  const topAspect = report.aspects[0];
  const watchAspect = report.aspects[1] ?? report.aspects[0];
  // Hero teases a *different* aspect than the free preview (which uses
  // topAspect) so the same gift line isn't shown twice down the page.
  const heroAspect = report.aspects[2] ?? report.aspects[0];
  const strengthDim = [...dims].sort((a, b) => b.score - a.score)[0];

  return (
    <>
      <SiteHeader />
      <Track event="landing_view" />
      <main className="relative">
        {/* ============================================================ HERO */}
        <section className="relative overflow-hidden border-b border-ink/10">
          {/* Ambient motion layer — continuous float / spin / twinkle so the
              hero never goes still. NOTE: do NOT combine animate-floaty with
              scroll-parallax on one element (the animation shorthand collides);
              keep ambient and scroll-driven motion on separate nodes. */}
          <DoodleStar className="pointer-events-none absolute left-[4%] top-28 hidden h-9 w-9 text-gold animate-floaty [--r:-14deg] md:block" />
          <DoodleConstellation className="pointer-events-none absolute right-[6%] top-14 hidden h-24 w-32 text-wine/50 animate-floaty-slow [--r:8deg] md:block" />
          <DoodleAsterisk className="pointer-events-none absolute bottom-32 left-[8%] hidden h-8 w-8 text-ink/30 animate-floaty-fast [--r:18deg] lg:block" />
          <DoodleHeart className="pointer-events-none absolute bottom-20 right-[16%] hidden h-7 w-7 text-wine/50 animate-floaty [--r:-10deg] lg:block" />
          <DoodleSquiggle className="pointer-events-none absolute left-[42%] top-16 hidden h-4 w-16 text-gold/50 animate-floaty-slow [--r:-6deg] lg:block" />
          {/* twinkling star dots — desynced via negative delays */}
          <span className="pointer-events-none absolute left-[18%] top-40 hidden h-1.5 w-1.5 rounded-full bg-gold animate-twinkle md:block" />
          <span className="pointer-events-none absolute left-[30%] top-24 hidden h-1 w-1 rounded-full bg-ink/40 animate-twinkle [animation-delay:-1.1s] md:block" />
          <span className="pointer-events-none absolute right-[22%] top-44 hidden h-1.5 w-1.5 rounded-full bg-wine/60 animate-twinkle-slow md:block" />
          <span className="pointer-events-none absolute right-[40%] bottom-40 hidden h-1 w-1 rounded-full bg-gold animate-twinkle [animation-delay:-2s] lg:block" />
          {/* orbiting rings — each ring carries a dot so the rotation is
              actually visible (a bare spinning circle reads as still).
              Desynced speeds + one reverse direction = a quiet orrery. */}
          <div className="pointer-events-none absolute -right-48 top-2 h-[38rem] w-[38rem] rounded-full border border-ink/[0.07] animate-spin-mid">
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/50" />
          </div>
          <div className="pointer-events-none absolute -right-28 top-36 h-[26rem] w-[26rem] rounded-full border border-gold/30 animate-spin-mid2 [animation-direction:reverse]">
            <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
          </div>
          <div className="pointer-events-none absolute -left-36 bottom-0 h-[22rem] w-[22rem] rounded-full border border-wine/12 animate-spin-slow">
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine/60" />
          </div>
          {/* scroll-driven depth (kept separate from ambient animations) */}
          <div className="pointer-events-none absolute -left-24 top-1/3 h-[18rem] w-[18rem] rounded-full border border-ink/[0.04] scroll-parallax" />

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:px-8 md:pb-24 md:pt-20">
            {/* copy */}
            <div>
              <p className="eyebrow text-wine animate-fadeUp [animation-delay:40ms]">
                Synastry · Relationship compatibility report
              </p>
              <h1 className="mt-5 max-w-2xl font-serif font-semibold text-fluid-hero text-ink">
                <span className="block">
                  <MaskedText autoplay text="Two charts." />
                </span>
                <span className="block">
                  <MaskedText autoplay text="One deeper" delay={130} />
                </span>
                <span className="block">
                  <MaskedText autoplay text="connection." delay={260} className="doodle-underline italic text-wine" />
                </span>
              </h1>
              <p className="mt-7 max-w-lg text-[1.05rem] leading-8 text-muted animate-fadeUp [animation-delay:400ms]">
                A private reading of how two birth charts connect — <span className="font-medium text-ink">where you click, where you tend to misread each other, and what to try next.</span> Real chart math, written in plain English, delivered as a PDF you keep.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row animate-fadeUp [animation-delay:520ms]">
                <Link
                  href="/create"
                  className="btn-shimmer group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[0.72rem] uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
                >
                  Explore your connection
                  <DoodleArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="#sample-spotlight"
                  className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.72rem] uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine"
                >
                  See a real sample
                </Link>
              </div>
              <p className="mt-5 text-[0.68rem] uppercase tracking-[0.16em] text-muted animate-fadeUp [animation-delay:620ms]">
                Free first look · {PRODUCT.priceLabel} once · No subscription
              </p>
            </div>

            {/* real excerpt card — genuine engine output, not a mock */}
            <div className="relative mx-auto w-full max-w-[440px] animate-fadeUp [animation-delay:300ms]">
              <TiltCard className="relative" max={4}>
                <div className="absolute -left-5 top-10 hidden h-[90%] w-[92%] rotate-[-4deg] border border-ink/10 bg-paper/50 md:block" />
                <div className="absolute -right-3 top-4 hidden h-[94%] w-[94%] rotate-[3deg] border border-ink/10 bg-paper/70 md:block" />
                <div className="relative border border-ink/12 bg-paper p-6 shadow-lift animate-pulse-float md:p-8">
                  <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                    <span className="font-serif text-sm tracking-[0.16em]">BETWEEN STARS</span>
                    <span className="rounded-full bg-ink px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.16em] text-cream">Real sample</span>
                  </div>
                  <p className="mt-6 text-[0.58rem] uppercase tracking-[0.18em] text-wine">
                    {report.theme.title} · {report.scores.overall}/100
                  </p>
                  <p className="mt-3 font-serif text-[2.4rem] leading-none font-semibold">
                    Maya <span className="italic text-wine">&amp;</span> Theo
                  </p>

                  {/* real dimension excerpt */}
                  <div className="mt-6 border-t border-ink/10 pt-5">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ink/70">{strengthDim.label}</p>
                      <span className="font-serif text-2xl text-wine">{strengthDim.score}</span>
                    </div>
                    <p className="mt-2 text-[0.92rem] leading-7 text-muted">
                      {strengthDim.explanation}
                    </p>
                    <p className="mt-3 text-[0.8rem] leading-6 text-ink">
                      <span className="mark-gold px-0.5">The gift:</span> {heroAspect.gift}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 text-[0.56rem] uppercase tracking-[0.16em] text-muted">
                    <span>Real chart math · Moshier ephemeris</span>
                    <Link href="/sample" className="text-wine hover:underline">Open full →</Link>
                  </div>
                </div>
              </TiltCard>

              <div className="absolute -bottom-5 -right-2 rotate-[-6deg] border border-wine/25 bg-cream px-4 py-2 text-[0.58rem] uppercase tracking-[0.18em] text-wine shadow-sm animate-floaty [--r:-6deg] md:-right-7">
                No signup · no blur
              </div>
              <DoodleStar className="absolute -left-2 top-6 hidden h-6 w-6 text-gold animate-floaty [--r:12deg] md:block" />
            </div>
          </div>
        </section>

        {/* ============================================ MARQUEE (constant motion) */}
        <div className="relative overflow-hidden border-b border-ink/10 bg-paper py-3.5">
          <div className="flex w-max animate-marquee gap-12 hover:[animation-play-state:paused]">
            {[
              "Real ephemeris math",
              "No subscription",
              "Instant PDF",
              "No account needed",
              "Plain English",
              "Private by default",
              "4-page report",
              "7-day make-it-right",
            ]
              .concat([
                "Real ephemeris math",
                "No subscription",
                "Instant PDF",
                "No account needed",
                "Plain English",
                "Private by default",
                "4-page report",
                "7-day make-it-right",
              ])
              .map((c, i) => (
                <span
                  key={i}
                  className="flex items-center gap-12 whitespace-nowrap text-[0.68rem] uppercase tracking-[0.2em] text-ink/70"
                >
                  {c}
                  <DoodleStar className="h-3 w-3 shrink-0 text-gold" />
                </span>
              ))}
          </div>
        </div>

        {/* ========================================== REAL REPORT SPOTLIGHT (ink) */}
        <section className="relative overflow-hidden bg-ink text-cream" id="sample-spotlight">
          <DoodleAsterisk className="pointer-events-none absolute right-[8%] top-16 hidden h-10 w-10 text-gold/40 animate-floaty-slow [--r:12deg] lg:block" />
          <DoodleStar className="pointer-events-none absolute left-[6%] bottom-16 hidden h-8 w-8 text-wine/50 animate-floaty [--r:-8deg] lg:block" />
          <DoodleConstellation className="pointer-events-none absolute right-[14%] bottom-10 hidden h-16 w-24 text-cream/15 animate-floaty-fast [--r:6deg] lg:block" />
          {/* twinkling field — the dark section reads as a night sky */}
          <span className="pointer-events-none absolute left-[12%] top-24 hidden h-1 w-1 rounded-full bg-gold animate-twinkle md:block" />
          <span className="pointer-events-none absolute left-[26%] top-16 hidden h-1.5 w-1.5 rounded-full bg-cream/70 animate-twinkle [animation-delay:-1.4s] md:block" />
          <span className="pointer-events-none absolute left-[44%] top-32 hidden h-1 w-1 rounded-full bg-gold animate-twinkle-slow lg:block" />
          <span className="pointer-events-none absolute right-[30%] top-24 hidden h-1.5 w-1.5 rounded-full bg-cream/60 animate-twinkle [animation-delay:-2.2s] lg:block" />
          <span className="pointer-events-none absolute right-[10%] bottom-32 hidden h-1 w-1 rounded-full bg-wine/70 animate-twinkle md:block" />
          <span className="pointer-events-none absolute left-[8%] bottom-28 hidden h-1.5 w-1.5 rounded-full bg-gold animate-twinkle [animation-delay:-0.8s] md:block" />
          <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
            <div className="max-w-2xl">
              <Reveal>
                <p className="eyebrow text-gold">A real report, opened up</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                  <MaskedText text="Not a horoscope." />
                  <br />
                  <span className="italic text-gold">
                    <MaskedText text="A reading you can use." delay={120} />
                  </span>
                </h2>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-6 max-w-xl text-sm leading-7 text-cream/65">
                  Every report is built from the actual geometry between two charts — the aspects, the orb, the dimensions. Here is what the sample pair actually got.
                </p>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {report.aspects.map((a, i) => (
                <Reveal key={a.title} delay={i * 110}>
                  <div className={`relative h-full border border-cream/15 bg-cream/[0.03] p-6 transition-colors hover:border-gold/40 animate-pulse-float [animation-delay:${-i * 2.4}s]`}>
                    <DoodleCircle className="absolute -right-2 -top-2 h-7 w-7 text-gold/30" />
                    <p className="text-[0.6rem] uppercase tracking-[0.16em] text-gold/80">{a.orb}</p>
                    <p className="mt-2 font-serif text-xl text-cream">{a.title}</p>
                    <p className="mt-3 text-sm leading-6 text-cream/70">{a.pattern}</p>
                    <div className="mt-4 space-y-2 border-t border-cream/10 pt-3 text-[0.78rem] leading-6 text-cream/55">
                      <p>
                        <span className="uppercase tracking-[0.14em] text-gold/80">Gift →</span> {a.gift}
                      </p>
                      <p>
                        <span className="uppercase tracking-[0.14em] text-wine">Friction →</span> {a.friction}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120}>
              <div className="mt-8 flex flex-col items-start gap-4 border-t border-cream/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-cream/65">
                  Three aspects shown — the full report reads all six scored dimensions, three defining aspects and three practical actions.
                </p>
                <Link
                  href="/sample"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-cream/30 px-6 py-3 text-[0.68rem] uppercase tracking-[0.16em] text-cream transition-colors hover:border-gold hover:text-gold"
                >
                  Open the full sample
                  <DoodleArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ============================================== FREE FIRST LOOK (cream) */}
        <section className="border-b border-ink/10">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-16 md:px-8 md:py-24">
            <Reveal>
              <div>
                <p className="eyebrow text-wine">See it free, first</p>
                <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                  <MaskedText text="A real first look," />
                  <br />
                  <MaskedText text="before you pay." delay={120} />
                </h2>
                <p className="mt-6 max-w-md text-sm leading-7 text-muted">
                  Enter two birth dates and get the relationship theme, one genuine strength and one pattern worth noticing — instantly. No account, no blurred preview, no email required.
                </p>
                <Link
                  href="/create"
                  className="btn-shimmer mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[0.72rem] uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
                >
                  Get your free first look
                  <DoodleArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4">
              <Reveal delay={80}>
                <div className="flex gap-4 border border-ink/10 bg-paper p-5 shadow-card animate-pulse-float [animation-delay:-1.3s]">
                  <DoodleStar className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.18em] text-wine">The theme</p>
                    <p className="mt-1 font-serif text-xl">{report.theme.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{report.theme.summary}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={160}>
                <div className="flex gap-4 border border-ink/10 bg-paper p-5 shadow-card animate-pulse-float [animation-delay:-3.1s]">
                  <DoodleHeart className="mt-0.5 h-5 w-5 shrink-0 text-wine/70" />
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.18em] text-wine">A real strength</p>
                    <p className="mt-1 text-sm leading-6 text-ink">{topAspect.gift}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={240}>
                <div className="flex gap-4 border border-ink/10 bg-paper p-5 shadow-card animate-pulse-float [animation-delay:-4.7s]">
                  <DoodleAsterisk className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.18em] text-wine">Worth noticing</p>
                    <p className="mt-1 text-sm leading-6 text-ink">{watchAspect.friction}</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* =========================================== HOW IT WORKS / WHAT YOU NEED */}
        <section className="bg-paper" id="how-it-works">
          <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
            <div className="mb-12 max-w-2xl">
              <Reveal>
                <p className="eyebrow text-wine">How it works</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                  <MaskedText text="Three quiet steps." />
                </h2>
              </Reveal>
            </div>
            <div className="grid gap-10 md:grid-cols-3 md:gap-8">
              {[
                ["01", "Two birth moments", "Add a name, date, time and city for each person. Coordinates and time zones are handled for you."],
                ["02", "A free first look", "See the relationship theme, one real strength and one pattern worth noticing. No signup, no blur."],
                ["03", "Unlock the full reading", `Pay ${PRODUCT.priceLabel} once. The 4-page PDF and private online report appear the moment generation finishes.`],
              ].map(([num, title, body], i) => (
                <Reveal key={num} delay={i * 110}>
                  <div className={`border-t border-ink/15 pt-5 ${i === 1 ? "md:translate-y-7" : i === 2 ? "md:translate-y-3" : ""}`}>
                    <div className="flex items-center gap-3">
                      <p className="font-serif text-5xl font-semibold text-wine md:text-6xl">{num}</p>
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

            {/* honest boundary — unknown birth time */}
            <Reveal delay={100}>
              <div className="mt-14 flex flex-col gap-4 border border-ink/12 bg-cream p-7 md:flex-row md:items-start md:gap-8">
                <DoodleFlourish className="h-6 w-20 shrink-0 text-wine/40" />
                <div>
                  <p className="text-[0.62rem] uppercase tracking-[0.18em] text-wine">Don&apos;t know the birth time?</p>
                  <p className="mt-2 text-sm leading-7 text-ink">
                    You can still continue. We use noon as a neutral placeholder and <span className="mark-wine px-0.5">clearly limit anything that depends on an exact minute</span> — rising signs and houses are never presented as fact. The core reading (sun, moon, planets, aspects) stays accurate either way.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ======================================= WHAT YOU GET + PRICE (cream) */}
        <section className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
            <Reveal>
              <div>
                <p className="eyebrow text-wine">Inside the full report</p>
                <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                  <MaskedText text="Everything you need," />
                  <br />
                  <MaskedText text="nothing you don't." delay={120} />
                </h2>
                <p className="mt-6 max-w-sm text-sm leading-7 text-muted">
                  Four designed pages. Six scored dimensions, three defining aspects, three concrete actions, and a share card that keeps birth data private.
                </p>
                <div className="mt-8 flex items-baseline gap-3">
                  <span className="font-serif font-semibold text-fluid-display text-wine">{PRODUCT.priceLabel}</span>
                  <span className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">once · no subscription</span>
                </div>
                <Link
                  href="/create"
                  className="btn-shimmer mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[0.72rem] uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
                >
                  Start your report
                  <DoodleArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {dims.map((d, i) => (
                <Reveal key={d.key} delay={(i % 3) * 70}>
                  <div className="flex items-baseline justify-between border-t border-ink/15 pt-3">
                    <h3 className="font-serif text-lg text-ink">{d.label}</h3>
                    <span className="font-serif text-2xl text-wine">{d.score}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-14 grid gap-4 border-t border-ink/15 pt-10 sm:grid-cols-3">
            {[
              ["Three defining aspects", `The strongest cross-chart contacts — like "${topAspect.title}" — with the gift and the friction stated plainly.`],
              ["Three things to try together", `Small, concrete prompts for the next few weeks. For this pair: "${report.actions[0]}"`],
              ["A share card", "Names, theme and score only. No birth data on the card. Share only if you want to."],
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

        {/* ================================================== TRUST CHAIN (ink) */}
        <section className="border-y border-ink/10 bg-ink text-cream">
          <div className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-24">
            <Reveal>
              <p className="eyebrow text-gold">Straight answers, before you buy</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="mt-4 max-w-2xl font-serif font-semibold text-fluid-h2">
                <MaskedText text="How this is made," />
                <br />
                <span className="italic text-gold">
                  <MaskedText text="and what it isn't." delay={120} />
                </span>
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-px overflow-hidden border border-cream/10 bg-cream/10 sm:grid-cols-2">
              {[
                ["Real calculations", "Chart positions and aspects are computed from the Moshier ephemeris — real planetary positions, not sun-sign entertainment."],
                ["Not written by a human", "No astrologer reads your birth data by hand. The reading is composed automatically from the chart geometry."],
                ["Not a prediction", "It does not predict marriage, breakups or affairs. It is a symbolic reading for self-reflection and conversation."],
                ["Private, by default", "Birth details are never shown on the share card. Reports have private, noindex links. You can delete yours anytime."],
                ["7-day make-it-right", `If the report does not feel useful, email ${PRODUCT.supportEmail} within 7 days and we will make it right.`],
                ["One price, done", `${PRODUCT.priceLabel} once. No recurring charge, no dashboard, no upsell after checkout.`],
              ].map(([title, body], i) => (
                <Reveal key={title} delay={(i % 2) * 80 + Math.floor(i / 2) * 80}>
                  <div className="h-full bg-ink p-7">
                    <p className="font-serif text-xl text-gold">{title}</p>
                    <p className="mt-3 text-sm leading-7 text-cream/70">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================== FAQ */}
        <section className="mx-auto max-w-4xl px-5 py-20 md:px-8 md:py-24" id="faq">
          <Reveal>
            <p className="eyebrow text-wine">FAQ</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
              <MaskedText text="Honest answers." />
            </h2>
          </Reveal>
          <div className="mt-10 divide-y divide-ink/10 border-t border-ink/10">
            {faqs.map((item, i) => (
              <Reveal key={item.q} delay={i * 55} variant="fade">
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
              <a className="text-wine underline decoration-wine/30 underline-offset-4 hover:decoration-wine" href={`mailto:${PRODUCT.supportEmail}`}>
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
