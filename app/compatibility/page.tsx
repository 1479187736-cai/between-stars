import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Collection } from "@/components/Collection";
import { SignPicker } from "@/components/SignPicker";
import { Track } from "@/components/Track";
import Link from "next/link";

export const metadata = {
  title: "Zodiac compatibility for all 78 Sun sign pairs",
  description: "Choose two zodiac signs for a free story about attraction, different ways of showing care and a small thing to try together.",
};

export default function Compatibility() {
  return <>
    <SiteHeader />
    <Track event="zodiac_view" />
    <main>
      <section className="night observatory">
        <div className="instrument">
          <div className="tool-art signs" aria-hidden="true" />
          <h1>Zodiac <em>compatibility</em></h1>
          <SignPicker />
          <Link className="sky-link" href="/relationships#reading">Find your signs with two birthdays</Link>
        </div>
      </section>
      <Collection current="signs" />
    </main>
    <SiteFooter />
  </>;
}
