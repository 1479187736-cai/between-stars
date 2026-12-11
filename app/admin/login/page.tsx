import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { loginAction } from "../actions";

export const metadata: Metadata = {
  title: "Operator login",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  invalid: "That password is not correct.",
  rate: "Too many attempts. Wait a few minutes and try again.",
  disabled: "The operator password is not configured on this server.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const configured = adminConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5 py-12">
      <div className="w-full max-w-sm border border-ink/15 bg-paper p-8">
        <div className="flex items-center gap-3">
          <BrandMark className="h-8 w-8" />
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.24em] text-wine">Between Stars</p>
            <p className="font-serif text-xl leading-none">Operator</p>
          </div>
        </div>

        <p className="mt-6 text-sm leading-7 text-muted">
          This area is private. It is not linked from the public site and is excluded from search
          engines.
        </p>

        {configured ? (
          <form action={loginAction} className="mt-6">
            <label
              htmlFor="admin-password"
              className="text-[0.6rem] uppercase tracking-[0.18em] text-muted"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-2 w-full border border-ink/20 bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-wine"
            />
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-ink px-6 py-3 text-[0.7rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine"
            >
              Sign in
            </button>
          </form>
        ) : (
          <div className="mt-6 border border-wine/30 bg-wine/5 p-4 text-xs leading-6 text-ink/80">
            Set <code className="font-mono">ADMIN_PASSWORD</code> in the server environment, then
            restart the service. Until then, the operator area is disabled.
          </div>
        )}

        {error && ERRORS[error] ? (
          <p role="alert" className="mt-4 text-xs leading-5 text-wine">
            {ERRORS[error]}
          </p>
        ) : null}

        <Link
          href="/"
          className="mt-6 inline-block text-[0.65rem] uppercase tracking-[0.16em] text-muted underline decoration-ink/20 underline-offset-4 hover:text-wine"
        >
          Back to the site
        </Link>
      </div>
    </main>
  );
}
