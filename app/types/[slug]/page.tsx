import { TypeEmblem } from "@/components/TypeEmblem";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { typeList } from "@/lib/connection";
import { zodiacPairs, signs } from "@/lib/zodiac";
import { signType } from "@/lib/connection";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return typeList.map(({ slug }) => ({ slug }));
}
function find(slug: string) {
  return typeList.find((t) => t.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const type = find((await params).slug);
  return { title: type.name + " relationship type", description: `${type.line} ${type.gift}` };
}
export default async function Guide({ params }: Props) {
  const type = find((await params).slug);
  const pairs = zodiacPairs.filter(({ first, second }) => signType(first, second) === type);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="guide-cover">
          <div>
            <Link href="/types">← All relationship types</Link>
            <span aria-hidden="true">
              <TypeEmblem mark={type.mark} />
            </span>
            <h1>{type.name}</h1>
            <p>{type.line}</p>
          </div>
        </section>
        <article className="pair-essay">
          <h2>What draws you in</h2>
          <p>{type.gift}</p>
          <h2>Where you may clash</h2>
          <p>{type.friction}</p>
          <h2>Something to try</h2>
          <p>{type.practice}</p>
          <Link className="sky-action" href="/relationships#reading">
            Find your own type →
          </Link>
          <h2>Sun sign examples</h2>
          <p>These pairs share this first impression. Compare both charts to see where your scores differ.</p>
          <div className="pair-list">
            {pairs.map((p) => (
              <Link key={p.slug} href={`/compatibility/${p.slug}`}>
                {signs[p.first][0]} &amp; {signs[p.second][0]} ↗
              </Link>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
