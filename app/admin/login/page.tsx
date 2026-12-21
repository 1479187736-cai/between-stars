import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { loginAction } from "../actions";

export const metadata: Metadata = {
  title: "运营后台登录",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  invalid: "密码不正确。",
  rate: "尝试过于频繁，请稍后再试。",
  disabled: "服务器尚未配置运营后台密码。",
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
    <main lang="zh-CN" className="flex min-h-screen items-center justify-center bg-cream px-5 py-12">
      <div className="w-full max-w-sm border border-ink/15 bg-paper p-8">
        <div className="flex items-center gap-3">
          <BrandMark className="h-8 w-8" />
          <div>
            <p className="text-micro uppercase tracking-[0.24em] text-wine">Between Stars</p>
            <p className="font-serif text-xl leading-none">运营后台</p>
          </div>
        </div>

        <p className="mt-6 text-sm leading-7 text-muted">
          使用管理员密码登录。
        </p>

        {configured ? (
          <form action={loginAction} className="mt-6">
            <label
              htmlFor="admin-password"
              className="text-micro uppercase tracking-[0.18em] text-muted"
            >
              管理员密码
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
              className="mt-4 w-full rounded-full bg-ink px-6 py-3 text-micro uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine"
            >
              登录
            </button>
          </form>
        ) : (
          <div className="mt-6 border border-wine/30 bg-wine/5 p-4 text-xs leading-6 text-ink/80">
            请在服务器环境中设置 <code className="font-mono">ADMIN_PASSWORD</code>，然后重启服务。
          </div>
        )}

        {error && ERRORS[error] ? (
          <p role="alert" className="mt-4 text-xs leading-5 text-wine">
            {ERRORS[error]}
          </p>
        ) : null}

        <Link
          href="/"
          className="mt-6 inline-block text-micro uppercase tracking-[0.18em] text-muted underline decoration-ink/20 underline-offset-4 hover:text-wine"
        >
          返回网站
        </Link>
      </div>
    </main>
  );
}
