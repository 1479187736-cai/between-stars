import Link from "next/link";
import { SelfPortrait } from "@/components/SelfPortrait";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Track } from "@/components/Track";
export const metadata = {
  title: "My love style by birthday",
  description: "Explore how you show love through your Venus sign, Sun sign and birth moon phase. Check your reading against nine everyday choices.",
};

const questions = [
  ["What does my birthday tell me?", "We estimate your Sun sign, the Moon’s phase and Venus’s sign at noon UTC on your birthday. We use them as starting points for stories about your habits, emotional needs and ways of showing care. Pick a reaction to a real-life situation for a practical exercise based on your own answer."],
  ["Do I need a birth time or place?", "Just your birthday. These estimates can shift near sign and phase changes. This reading leaves out time-sensitive details like your rising sign and houses."],
  ["How much is free?", "Your entire star portrait, the reflection exercises, share card and love quiz are free. You can also try the two-person test for free. The optional paid report compares two full birth charts."],
  ["What happens to my details?", "Your portrait is calculated on this device. Choose “Remember my birthday” to store the date in this browser, then “Forget birthday” to remove it. Your card shows your title, Sun sign, Moon phase and a short line. We count tool use without collecting your birthday or individual answers."],
  ["What if the reading doesn’t sound like me?", "Keep the parts that fit and question the rest. Astrology offers prompts for reflection and entertainment. Your own experience matters most. You can also take the love quiz based entirely on choices you make."],
];

export default function PortraitPage() {
  return <>
    <SiteHeader />
    <Track event="landing_view" />
    <Track event="portrait_view" />
    <main className="self-home">
      <SelfPortrait />
      <section className="portrait-paths" id="discover">
        <h2>Explore more</h2>
        <Link href="/love-quiz">
          <span className="path-art love-art" aria-hidden="true" />
          <span><strong>How do I show love?</strong><small>Discover your love style in nine questions.</small></span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link href="/relationships">
          <span className="path-art pair-art" aria-hidden="true" />
          <span><strong>What draws us together?</strong><small>See where two birthdays click and clash.</small></span>
          <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <section className="reading-faq" id="how-it-works">
        <h2 id="faq">About your portrait</h2>
        {questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <a className="portrait-more" href="#reading">Back to my portrait ↑</a>
      </section>
    </main>
    <SiteFooter />
  </>;
}
