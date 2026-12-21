import { orderStatusLabel } from "@/lib/admin-display";

export function StatusBadge({ status }: { status: string }) {
  let className = "border-ink/15 bg-cream text-muted";
  if (status === "ready") className = "border-green-700/30 bg-green-700/10 text-green-800";
  else if (status === "failed") className = "border-wine/30 bg-wine/10 text-wine";
  else if (status === "refunded" || status === "disputed") className = "border-ink/20 bg-ink/5 text-ink/70";
  else if (status === "paid" || status === "generating") className = "border-gold/50 bg-gold/10 text-ink";

  return (
    <span className={`inline-block border px-2 py-0.5 text-micro uppercase tracking-[0.18em] ${className}`}>
      {orderStatusLabel(status)}
    </span>
  );
}
