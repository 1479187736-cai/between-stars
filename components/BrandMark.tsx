export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <circle cx="13.5" cy="20" r="10.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="26.5" cy="20" r="10.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M20 11.75a10.5 10.5 0 0 1 0 16.5 10.5 10.5 0 0 1 0-16.5Z" fill="currentColor" opacity=".28" />
      <path d="M20 13.5Q20.5 19.5 24 20Q20.5 20.5 20 26.5Q19.5 20.5 16 20Q19.5 19.5 20 13.5Z" fill="currentColor" />
      <path d="M30.5 2Q31 7 34.5 7.5Q31 8 30.5 13Q30 8 26.5 7.5Q30 7 30.5 2Z" fill="currentColor" />
    </svg>
  );
}
