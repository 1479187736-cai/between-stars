import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { requireAdmin } from "@/lib/admin-auth";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: "Operator",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/system", label: "System" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-ink/10 bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <BrandMark className="h-7 w-7" />
            <div>
              <p className="text-[0.55rem] uppercase tracking-[0.24em] text-wine">Between Stars</p>
              <p className="font-serif text-lg leading-none">Operator</p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-[0.65rem] uppercase tracking-[0.16em] text-muted">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-wine">
                {item.label}
              </Link>
            ))}
            <Link href="/" className="hover:text-wine">
              View site
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="uppercase tracking-[0.16em] hover:text-wine">
                Log out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 md:py-10">{children}</main>
    </div>
  );
}
