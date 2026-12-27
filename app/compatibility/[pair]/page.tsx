import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ShareCard } from "@/components/ConnectionCard";
import { CreateLink } from "@/components/CreateLink";
import { Track } from "@/components/Track";
import { signReading } from "@/lib/birthday-reading";
import { signType } from "@/lib/connection";
import { symbols, zodiacPairs } from "@/lib/zodiac";

type Params = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return zodiacPairs.map(({ slug }) => ({ pair: slug }));
}

function lookup(slug: string) {
  const pair = zodiacPairs.find(item => item.slug === slug);
  if (!pair) notFound();
  return { ...pair, reading: signReading(pair.first, pair.second, "attraction") };
}

export async function generateMetadata({ params }: Params) {
  const { reading } = lookup((await params).pair);
  const title = reading.a + " and " + reading.b + " compatibility";
  return { title, description: reading.scene };
}

export default async function Match({ params }: Params) {
  const { first, second, reading } = lookup((await params).pair);
  const profile = signType(first, second);
  return <>
    <SiteHeader />
    <Track event="zodiac_view" />
    <Track event="zodiac_result" />
    <main>
      <section className="night observatory">
        <div className="instrument">
          <div className="paired-signs" aria-hidden="true"><i>{symbols[first]}︎</i><i>{symbols[second]}︎</i></div>
          <p className="engraved">Sun sign compatibility</p>
          <h1>{reading.a} <em>&amp;</em> {reading.b}</h1>
          <h2><Link href={`/types/${profile.slug}`}>{profile.name} ↗</Link></h2>
          <p className="tool-lead">{reading.scene}</p>
          <div className="sky-tools">
            <ShareCard kind="zodiac" title={profile.name} subtitle={`${reading.a} & ${reading.b}`} mark={profile.mark} message={profile.line} />
            <Link className="sky-link" href="/compatibility">Pick another pair</Link>
          </div>
        </div>
      </section>
      <article className="pair-essay">
        <h2>{reading.title}</h2><p>{profile.line}</p>
        <h2>How you show care</h2><p>{reading.instincts}</p>
        <h2>Where you might miss each other</h2><p>{reading.contrast}</p>
        <h2>Try this together</h2><p>{reading.practice}</p>
        <CreateLink className="sky-action">Compare our birth charts free <span aria-hidden="true">→</span></CreateLink>
      </article>
    </main>
    <SiteFooter />
  </>;
}
