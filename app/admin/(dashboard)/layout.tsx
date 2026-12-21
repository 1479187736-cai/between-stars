import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { BrandMark } from "@/components/BrandMark";
import { requireAdmin } from "@/lib/admin-auth";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: "运营后台",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div lang="zh-CN" className="min-h-screen bg-cream text-ink">
      <header className="border-b border-ink/10 bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
          <Link href="/admin" aria-label="Between Stars 运营后台" className="flex items-center gap-2">
            <BrandMark className="h-7 w-7 text-wine" />
            <span className="font-serif text-lg font-semibold leading-none">Between Stars</span>
          </Link>
          <AdminNav />
          <div className="flex items-center gap-3 text-xs text-muted">
            <Link href="/" className="hover:text-wine">访问网站</Link>
            <form action={logoutAction}>
              <button type="submit" className="hover:text-wine">退出</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 md:py-10">{children}</main>
    </div>
  );
}
