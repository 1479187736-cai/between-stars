import { TypeEmblem } from "@/components/TypeEmblem";
import Link from "next/link";
import { typeList } from "@/lib/connection";
export function TypeIndex({ compact = false }: { compact?: boolean }) {
  return (
    <div className="type-index">
      {(compact ? typeList.slice(0, 4) : typeList).map((p) => (
        <Link key={p.slug} href={`/types/${p.slug}`}>
          <span aria-hidden="true">
            <TypeEmblem mark={p.mark} />
          </span>
          <div>
            <strong>{p.name}</strong>
            <p>{p.line}</p>
          </div>
          <i aria-hidden="true">↗</i>
        </Link>
      ))}
      {compact && <Link href="/types">Explore all 12 relationship types →</Link>}
    </div>
  );
}
