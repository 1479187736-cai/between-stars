import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="bg-cream">
        <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center px-5 py-16 md:px-8">
          <p className="eyebrow text-wine">404</p>
          <h1 className="mt-5 font-serif text-5xl leading-none md:text-6xl">
            This page drifted
            <br />
            out of orbit.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted">
            The link may be incomplete, expired, or simply wrong. Your report link is long and private; check
            that you copied all of it.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex justify-center rounded-full bg-ink px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] text-cream hover:bg-wine"
            >
              Back home
            </Link>
            <Link
              href="/sample"
              className="inline-flex justify-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] hover:border-wine hover:text-wine"
            >
              View sample
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
