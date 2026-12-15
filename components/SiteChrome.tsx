import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { PRODUCT } from "@/lib/config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-5 md:h-[72px] md:px-8">
        <Link href="/" aria-label="Between Stars home" className="group flex items-center gap-2.5 text-ink">
          <BrandMark className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:rotate-6 md:h-9 md:w-9" />
          <span className="whitespace-nowrap font-serif text-[0.85rem] tracking-[0.1em] sm:text-[1.15rem] sm:tracking-[0.18em] md:text-xl max-[359px]:hidden">
            BETWEEN STARS
          </span>
        </Link>
        <nav className="hidden items-center gap-9 text-micro uppercase tracking-[0.18em] text-muted md:flex">
          <a className="transition-colors hover:text-ink" href="/#how-it-works">
            How it works
          </a>
          <Link className="transition-colors hover:text-ink" href="/sample">
            Sample report
          </Link>
          <a className="transition-colors hover:text-ink" href="/#faq">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <details className="group relative md:hidden max-[359px]:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-ink/15 px-3 py-2 text-micro uppercase tracking-[0.18em] text-muted [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="absolute right-0 top-full z-50 mt-2 w-48 border border-ink/15 bg-paper p-4 shadow-card">
              <a className="block py-2 text-micro uppercase tracking-[0.18em] text-ink/80 hover:text-wine" href="/#how-it-works">
                How it works
              </a>
              <Link className="block py-2 text-micro uppercase tracking-[0.18em] text-ink/80 hover:text-wine" href="/sample">
                Sample report
              </Link>
              <a className="block py-2 text-micro uppercase tracking-[0.18em] text-ink/80 hover:text-wine" href="/#faq">
                FAQ
              </a>
            </div>
          </details>
          <Link
            href="/create"
            className="whitespace-nowrap rounded-full border border-ink/20 px-3 py-2 text-micro uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine sm:px-4 sm:py-2.5 md:px-5"
          >
            <span className="hidden sm:inline">Create your report</span>
            <span className="sm:hidden">Create</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <p className="flex items-center gap-2.5 font-serif text-xl tracking-[0.18em]">
              <BrandMark className="h-7 w-7 shrink-0" />
              BETWEEN STARS
            </p>
            <p className="mt-4 font-sans text-sm leading-6 text-muted">
              A private reading for two. Real chart calculations, written in plain English, delivered as a
              beautiful PDF. One-time {PRODUCT.priceLabel}, no subscription.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 font-sans text-sm sm:grid-cols-3">
            <div>
              <p className="mb-4 text-micro uppercase tracking-[0.18em] text-muted">Product</p>
              <ul className="space-y-2.5">
                <li><Link className="hover:text-wine" href="/create">Create a report</Link></li>
                <li><Link className="hover:text-wine" href="/sample">Sample report</Link></li>
                <li><a className="hover:text-wine" href="/#how-it-works">How it works</a></li>
              </ul>
            </div>
            <div>
              <p className="mb-4 text-micro uppercase tracking-[0.18em] text-muted">Fine print</p>
              <ul className="space-y-2.5">
                <li><Link className="hover:text-wine" href="/privacy">Privacy</Link></li>
                <li><Link className="hover:text-wine" href="/terms">Terms</Link></li>
                <li><a className="hover:text-wine" href={`mailto:${PRODUCT.supportEmail}`}>Contact</a></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="mb-4 text-micro uppercase tracking-[0.18em] text-muted">A note</p>
              <p className="text-sm leading-6 text-muted">
                Astrology is a symbolic language, not a prediction machine. Use this report for
                entertainment and self-reflection.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-ink/10 pt-5 text-micro uppercase tracking-[0.18em] text-muted md:flex-row">
          <p>© {new Date().getFullYear()} Between Stars. Independent studio.</p>
          <p>Made for curious pairs, everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
