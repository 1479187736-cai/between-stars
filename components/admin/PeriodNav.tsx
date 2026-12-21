import Link from "next/link";

export function PeriodNav({ days, href }: { days: number; href: (days: number) => string }) {
  return (
    <nav aria-label="统计日期范围" className="flex border border-ink/15 bg-paper p-1">
      {[1, 7, 30].map(value => (
        <Link key={value} href={href(value)} aria-current={days === value ? "page" : undefined}
          className={`px-3 py-1.5 text-sm ${days === value ? "bg-wine text-white" : "text-muted hover:text-wine"}`}>
          {value === 1 ? "今天" : `近 ${value} 天`}
        </Link>
      ))}
    </nav>
  );
}
