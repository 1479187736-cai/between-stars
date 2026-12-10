"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-cream px-5">
      <div className="max-w-md text-center">
        <p className="eyebrow text-wine">A small interruption</p>
        <h1 className="mt-4 font-serif text-4xl leading-none">The stars need a moment.</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Something went wrong while loading this page. Try again; if it keeps happening, contact us and we
          will help.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 rounded-full bg-ink px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.18em] text-cream hover:bg-wine"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
