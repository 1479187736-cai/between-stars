export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      {/* Two separate chart orbits, overlapping. */}
      <circle cx="14.5" cy="20" r="8.6" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="25.5" cy="20" r="8.6" stroke="currentColor" strokeWidth="1.9" opacity="0.4" />
      {/* The space between them: the only place the reading happens. */}
      <circle cx="20" cy="20" r="2.6" fill="#B08A54" />
    </svg>
  );
}
