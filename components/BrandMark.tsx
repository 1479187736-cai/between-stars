export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      {/* Two chart circles. The overlap is filled gold: the space between them
          is the only place the reading happens. */}
      <path d="M20 12.4A9 9 0 0 1 20 27.6 9 9 0 0 1 20 12.4Z" fill="#B08A54" fillOpacity="0.92" />
      <circle cx="15.2" cy="20" r="9" stroke="currentColor" strokeWidth="2" />
      <circle cx="24.8" cy="20" r="9" stroke="currentColor" strokeWidth="2" opacity="0.45" />
    </svg>
  );
}
