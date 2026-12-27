export function TypeEmblem({ mark }: { mark: string }) {
  return (
    <svg
      className="type-emblem"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={mark} />
    </svg>
  );
}
