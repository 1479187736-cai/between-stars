export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border border-ink/20 border-t-wine" />
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Reading the charts…</p>
      </div>
    </main>
  );
}
