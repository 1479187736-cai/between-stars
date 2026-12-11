"use client";

export function ConfirmButton({
  children,
  message,
}: {
  children: React.ReactNode;
  message: string;
}) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className="rounded-full border border-wine/40 px-4 py-2 text-[0.6rem] uppercase tracking-[0.14em] text-wine hover:bg-wine/5"
    >
      {children}
    </button>
  );
}
