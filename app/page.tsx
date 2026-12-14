import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { AspectContact, StarChart } from "@/components/StarChart";
import { Track } from "@/components/Track";
import { getSample } from "@/lib/sample";
import { PRODUCT } from "@/lib/config";
import { Reveal, MaskedText, TiltCard } from "@/components/Motion";
import {
  DoodleArrow,
  DoodleAsterisk,
  DoodleCircle,
  DoodleFlourish,
  DoodleHeart,
  DoodleStar,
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
    a: "You can continue. We use noon as a neutral placeholder, then check the chart at 00:00 and 23:59. Anything that changes across the day is marked approximate; a guessed rising sign is never presented as fact.",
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
  const strengthDim = [...dims].sort((a, b) => b.score - a.score)[0];

  return (
    <>
      <SiteHeader />
      <Track event="landing_view" />
      <main className="relative">
        {/* ============================================================ HERO */}
        <section className="relative overflow-hidden border-b border-ink/10">
          {/* The real two-chart map is the hero's visual signature. Ambient
              motion lives on its aspect lines, not on generic zodiac decor. */}

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:px-8 md:pb-24 md:pt-20">
            {/* copy */}
            <div>
              <p className="eyebrow text-balance text-wine animate-fadeUp [animation-delay:40ms]">
                A compatibility report for two · real birth charts, read together
              </p>
              <h1 className="mt-5 max-w-2xl font-serif font-semibold text-fluid-hero text-ink">
                <span className="block">
                  <MaskedText autoplay text="Two charts." />
                </span>
                <span className="block">
                  <MaskedText autoplay text="The space between them," delay={130} />
                </span>
                <span className="block">
                  <MaskedText autoplay text="made readable." delay={260} className="doodle-underline italic text-wine" />
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-[1.02rem] leading-8 text-muted animate-fadeUp [animation-delay:400ms]">
                The real contacts between two charts: <span className="font-medium text-ink">where you support each other, where friction repeats, and what to try next.</span> A private reading for two, with a 4-page PDF to keep — specific, measured, never a verdict.
              </p>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-micro uppercase tracking-[0.18em] text-muted animate-fadeUp [animation-delay:460ms]">
                <span className="whitespace-nowrap">Free first look</span>
                <span aria-hidden="true" className="opacity-60">·</span>
                <span className="whitespace-nowrap">{PRODUCT.priceLabel} once</span>
                <span aria-hidden="true" className="opacity-60">·</span>
                <span className="whitespace-nowrap">No subscription</span>
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row animate-fadeUp [animation-delay:520ms]">
                <Link
                  href="/create"
                  className="btn-shimmer group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-micro uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
                >
                  Get your free first look
                  <DoodleArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="#sample-spotlight"
                  className="inline-flex items-center justify-center rounded-full border border-ink/20 px-7 py-3.5 text-micro uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine"
                >
                  See a real sample
                </Link>
              </div>
            </div>

            {/* real excerpt card — genuine engine output, not a mock */}
            <div className="relative mx-auto w-full max-w-[440px] animate-fadeUp [animation-delay:300ms]">
              <TiltCard className="relative" max={4}>
                <div className="absolute -left-5 top-10 hidden h-[90%] w-[92%] rotate-[-4deg] border border-ink/10 bg-paper/50 md:block" />
                <div className="absolute -right-3 top-4 hidden h-[94%] w-[94%] rotate-[3deg] border border-ink/10 bg-paper/70 md:block" />
                <div className="relative border border-ink/12 bg-paper p-6 shadow-lift animate-pulse-float md:p-8">
                  <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                    <span className="font-serif text-sm tracking-[0.18em]">BETWEEN STARS</span>
                    <span className="rounded-full bg-ink px-2.5 py-1 text-micro uppercase tracking-[0.18em] text-cream">Real sample</span>
                  </div>
                  <p className="mt-6 text-micro uppercase tracking-[0.18em] text-wine">
                    {report.theme.title} · {report.scores.overall}/100
                  </p>
                  <p className="mt-3 font-serif text-[2.4rem] leading-none font-semibold">
                    Maya <span className="italic text-wine">&amp;</span> Theo
                  </p>

                  <div className="mt-5">
                    <StarChart
                      chartA={sample.chartA}
                      chartB={sample.chartB}
                      aspects={sample.aspects}
                      score={report.scores.overall}
                    />
                    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-micro uppercase tracking-[0.18em] text-muted">
                      <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />Gold · support</span>
                      <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-wine" />Wine · friction</span>
                    </div>
                  </div>

                  {/* real dimension excerpt */}
                  <div className="mt-5 border-t border-ink/10 pt-5">
                    <div className="flex items-baseline justify-between">
                      <p className="text-micro uppercase tracking-[0.18em] text-ink/70">{strengthDim.label}</p>
                      <span className="font-serif text-2xl text-wine">{strengthDim.score}</span>
                    </div>
                    <p className="mt-2 text-base leading-7 text-muted">
                      {strengthDim.explanation}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 text-micro uppercase tracking-[0.18em] text-muted">
                    <span>Real chart math · Moshier ephemeris</span>
                    <Link href="/sample" className="text-wine hover:underline">Open full →</Link>
                  </div>
                </div>
              </TiltCard>

              <div className="absolute -bottom-5 -right-2 rotate-[-6deg] border border-wine/25 bg-cream px-4 py-2 text-micro uppercase tracking-[0.18em] text-wine shadow-sm animate-floaty [--r:-6deg] md:-right-7">
                No signup · no blur
              </div>
              <DoodleStar className="absolute -left-2 top-6 hidden h-6 w-6 text-gold animate-floaty [--r:12deg] md:block" />
            </div>
          </div>
        </section>

        {/* ============================================ WHAT YOU GET (strip) */}
        <section className="border-b border-ink/10 bg-paper" aria-label="What the report includes">
          <div className="mx-auto grid max-w-6xl gap-7 px-5 py-8 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center md:gap-10 md:px-8 md:py-10">
            <div>
              <p className="text-micro uppercase tracking-[0.18em] text-wine">What you bring</p>
              <p className="mt-2 text-sm leading-6 text-ink">
                Two names, birth dates, times and cities. No account, no card to see the preview.
              </p>
            </div>
            <div>
              <p className="text-micro uppercase tracking-[0.18em] text-wine">What you get</p>
              <p className="mt-2 text-sm leading-6 text-ink">
                A private online reading, a designed 4-page PDF and a share card.
              </p>
            </div>
            <div>
              <p className="text-micro uppercase tracking-[0.18em] text-wine">How it works</p>
              <p className="mt-2 text-sm leading-6 text-ink">
                Charts calculated from real ephemeris data, written up in about a minute. {PRODUCT.priceLabel} once.
              </p>
            </div>
            <Link
              href="/create"
              className="inline-flex items-center justify-center rounded-full border border-ink/25 px-6 py-3 text-micro uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine"
            >
              Start the free preview
            </Link>
          </div>
        </section>

        {/* ========================================== REAL REPORT SPOTLIGHT (ink) */}
        <section className="relative overflow-hidden bg-ink text-cream" id="sample-spotlight">
          <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
            <div className="max-w-2xl">
              <Reveal>
                <p className="eyebrow text-gold">A real report, opened up</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                  <MaskedText text="Two charts. Real contacts." />
                  <br />
                  <span className="italic text-gold">
                    <MaskedText text="A reading you can use." delay={120} />
                  </span>
                </h2>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-6 max-w-xl text-sm leading-7 text-cream/65">
                  Every report starts with two separate charts, then reads the actual contacts between them. Gold marks support; wine marks friction or intensity. Here is what the sample pair actually got.
                </p>
              </Reveal>
              <Reveal delay={220}>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/create"
                    className="inline-flex items-center justify-center rounded-full bg-cream px-6 py-3 text-micro uppercase tracking-[0.18em] text-ink transition-colors hover:bg-gold"
                  >
                    Get the free preview
                  </Link>
                  <Link
                    href="/sample"
                    className="inline-flex items-center justify-center rounded-full border border-cream/30 px-6 py-3 text-micro uppercase tracking-[0.18em] text-cream transition-colors hover:border-gold hover:text-gold"
                  >
                    Read the full sample
                  </Link>
                </div>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {report.aspects.map((a, i) => (
                <Reveal key={a.title} delay={i * 110}>
                  <div className={`relative h-full border border-cream/15 bg-cream/[0.03] p-6 transition-colors hover:border-gold/40 animate-pulse-float [animation-delay:${-i * 2.4}s]`}>
                    <div className="flex items-start justify-between gap-3">
                      <p className="pt-2 text-micro uppercase tracking-[0.18em] text-gold/80">
                        {a.orb} · {a.tone === "harmony" ? "support" : a.tone === "tension" ? "friction" : "intensity"}
                      </p>
                      <AspectContact
                        chartA={sample.chartA}
                        chartB={sample.chartB}
                        aspect={sample.aspects[i]}
                        className="-mt-2 h-11 w-[4.5rem] shrink-0 bg-paper px-1.5 py-1"
                      />
                    </div>
                    <p className="mt-2 font-serif text-xl text-cream">{a.title}</p>
                    <p className="mt-3 text-sm leading-6 text-cream/70">{a.pattern}</p>
                    <div className="mt-4 space-y-2 border-t border-cream/10 pt-3 text-sm leading-6 text-cream/55">
                      <p>
                        <span className="uppercase tracking-[0.18em] text-gold/80">Gift →</span> {a.gift}
                      </p>
                      <p>
                        <span className="uppercase tracking-[0.18em] text-wine">Friction →</span> {a.friction}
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
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-cream/30 px-6 py-3 text-micro uppercase tracking-[0.18em] text-cream transition-colors hover:border-gold hover:text-gold"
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
                  className="btn-shimmer mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-micro uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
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
                    <p className="text-micro uppercase tracking-[0.18em] text-wine">The theme</p>
                    <p className="mt-1 font-serif text-xl">{report.theme.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{report.theme.summary}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={160}>
                <div className="flex gap-4 border border-ink/10 bg-paper p-5 shadow-card animate-pulse-float [animation-delay:-3.1s]">
                  <DoodleHeart className="mt-0.5 h-5 w-5 shrink-0 text-wine/70" />
                  <div>
                    <p className="text-micro uppercase tracking-[0.18em] text-wine">A real strength</p>
                    <p className="mt-1 text-sm leading-6 text-ink">{topAspect.gift}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={240}>
                <div className="flex gap-4 border border-ink/10 bg-paper p-5 shadow-card animate-pulse-float [animation-delay:-4.7s]">
                  <DoodleAsterisk className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="text-micro uppercase tracking-[0.18em] text-wine">Worth noticing</p>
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
                  <p className="text-micro uppercase tracking-[0.18em] text-wine">Don&apos;t know the birth time?</p>
                  <p className="mt-2 text-sm leading-7 text-ink">
                    You can still continue. We use noon as a neutral placeholder and <span className="mark-wine px-0.5">clearly limit anything that depends on an exact minute</span> — rising signs and time-sensitive contacts are never presented as fact. The core reading stays weighted toward what holds across the day.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ======================================= WHAT YOU GET + PRICE (cream) */}
        <section className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow text-wine">Inside the full report</p>
              <h2 className="mt-4 font-serif font-semibold text-fluid-h2">
                <MaskedText text="Everything you need," />
                <br />
                <MaskedText text="nothing you don't." delay={120} />
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 border-t border-ink/15 pt-10">
            <div className="grid gap-10 md:grid-cols-2 md:gap-16">
              <Reveal>
                <div className="space-y-4">
                  <div>
                    <p className="text-micro uppercase tracking-[0.18em] text-wine">Free first look</p>
                    <p className="mt-1 text-sm leading-6 text-muted">The relationship theme, one real strength and one pattern worth noticing. No account or payment.</p>
                  </div>
                  <div>
                    <p className="text-micro uppercase tracking-[0.18em] text-wine">Full report</p>
                    <p className="mt-1 text-sm leading-6 text-muted">Six dimensions, three defining aspects, three concrete actions, a private online report, a 4-page PDF and a share card.</p>
                  </div>
                </div>
              </Reveal>

              <div className="grid content-start gap-x-10 gap-y-4 sm:grid-cols-2">
                {dims.map((d, i) => (
                  <Reveal key={d.key} delay={(i % 2) * 70}>
                    <div className="flex items-baseline justify-between gap-4 border-t border-ink/15 pt-3">
                      <h3 className="font-serif text-lg text-ink">{d.label}</h3>
                      <span className="font-serif text-2xl text-wine">{d.score}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-6 border-t border-ink/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-baseline gap-3">
                <span className="font-serif font-semibold text-fluid-display text-wine">{PRODUCT.priceLabel}</span>
                <span className="text-micro uppercase tracking-[0.18em] text-muted">once · no subscription</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href="/create"
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-micro uppercase tracking-[0.18em] text-cream transition-transform duration-200 hover:scale-[1.03] hover:bg-wine active:scale-100"
                >
                  Start your report
                  <DoodleArrow className="h-3.5 w-3.5" />
                </Link>
                <Link href="/sample" className="text-micro uppercase tracking-[0.18em] text-wine underline decoration-wine/30 underline-offset-4 hover:decoration-wine">
                  Open the complete sample →
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-4 border-t border-ink/15 pt-10 sm:grid-cols-3">
            {[
              ["Why do we click — or clash?", `Real contacts like "${topAspect.title}", with the gift and the friction stated plainly.`],
              ["What can we try together?", `Small, concrete prompts for the next few weeks. For this pair: "${report.actions[0]}"`],
              ["What can we keep or share?", "A 4-page PDF to read together, plus a share card with no birth dates or places. Share only if you want to."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 100}>
                <div>
                  <p className="text-micro uppercase tracking-[0.18em] text-wine">{title}</p>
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
                ["Private, by default", "Birth details are never shown on the share card. Reports have private, noindex links, and you can ask us to delete yours anytime."],
                ["14-day make-it-right", `If the report is not delivered or does not feel useful, email ${PRODUCT.supportEmail} within 14 days and we will make it right.`],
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
