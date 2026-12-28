import { SiteMenu } from "./SiteMenu";
import Link from "next/link";
import { CreateLink } from "@/components/CreateLink";
import { PRODUCT } from "@/lib/config";

export function SiteHeader({ home = false }: { home?: boolean }) {
  const base = home ? "" : "/";
  return (
    <header className={home ? "site-head portrait-head" : "site-head"}>
      <div>
        <Link className="wordmark" href="/" aria-label="Between Stars home">
          <span className="star-logo" aria-hidden="true" />Between Stars
        </Link>
        <nav aria-label="Main">
          <Link href="/love-quiz">Love quiz</Link>
          <Link href="/types">Relationship types</Link>
          <Link href={`${base}#how-it-works`}>How it works</Link>
        </nav>
        {home ? (
          <Link className="site-start" href="/sample">Sample report <span aria-hidden="true">↗</span></Link>
        ) : (
          <Link className="site-start" href="/#reading">Explore us <span aria-hidden="true">↗</span></Link>
        )}
        <SiteMenu home={home} />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <p className="flex items-center gap-2.5 font-serif text-2xl tracking-[0.025em]">
              <span className="star-logo" aria-hidden="true" />
              Between Stars
            </p>
            <p className="mt-4 font-sans text-sm leading-6">
              {PRODUCT.tagline} Your star portrait is free. An optional two-chart reading with a four-page PDF costs {PRODUCT.priceLabel} once.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 font-sans text-sm sm:grid-cols-3">
            <div>
              <p className="mb-4 text-micro uppercase tracking-[0.18em]">Product</p>
              <ul className="space-y-2.5">
                <li><Link href="/myself">My star portrait</Link></li>
                <li><Link href="/love-quiz">Love personality quiz</Link></li>
                <li><Link href="/relationships">Relationship test</Link></li>
                <li><CreateLink className="hover:text-white">Chart preview</CreateLink></li>
                <li><Link className="hover:text-white" href="/sample">Sample report</Link></li>
                <li><a className="hover:text-white" href="/#how-it-works">How it works</a></li>
              </ul>
            </div>
            <div>
              <p className="mb-4 text-micro uppercase tracking-[0.18em]">Fine print</p>
              <ul className="space-y-2.5">
                <li><Link className="hover:text-white" href="/privacy">Privacy</Link></li>
                <li><Link className="hover:text-white" href="/terms">Terms</Link></li>
                <li><a className="hover:text-white" href={`mailto:${PRODUCT.supportEmail}`}>Contact</a></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="mb-4 text-micro uppercase tracking-[0.18em]">Discover</p>
              <ul className="mb-4 space-y-2.5">
                <li><Link href="/types">Relationship types</Link></li>
                <li><Link href="/compatibility">Zodiac matches</Link></li>
                <li><Link href="/moon-match">Moon phases</Link></li>
                <li><Link href="/this-week">Question for two</Link></li>
                <li><Link href="/#oracle">Daily oracle</Link></li>
                <li><Link href="/#journal">The Journal</Link></li>
                <li><Link href="/#faq">FAQ</Link></li>
              </ul>
              <p className="text-sm leading-6">
                Use these symbolic readings for entertainment and self-reflection.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/15 pt-5 text-micro uppercase tracking-[0.18em] md:flex-row">
          <p>© {new Date().getFullYear()} Between Stars. Independent studio.</p>
          <p>Made for curious people, everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
