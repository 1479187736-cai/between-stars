import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { MoonMatch } from "@/components/MoonMatch";
import { Collection } from "@/components/Collection";
import { Track } from "@/components/Track";

export const metadata = {
  title: "Moon phase match",
  description: "See the Moon on two birthdays, compare the illuminated sides and save your own two-moon keepsake for free.",
};

export default function MoonPage() {
  return <>
    <SiteHeader />
    <Track event="moon_view" />
    <main>
      <section className="night observatory"><MoonMatch /></section>
      <Collection current="moon" />
      <p className="art-credit">Moon texture adapted from the <a href="https://svs.gsfc.nasa.gov/4720/">NASA Scientific Visualization Studio CGI Moon Kit</a> · NASA/GSFC/Arizona State University</p>
    </main>
    <SiteFooter />
  </>;
}
