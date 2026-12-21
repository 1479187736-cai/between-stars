"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/admin", label: "流量概览" },
  { href: "/admin/videos", label: "视频推广" },
  { href: "/admin/orders", label: "订单管理" },
  { href: "/admin/system", label: "系统设置" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="运营后台" className="order-last grid w-full grid-cols-4 sm:order-none sm:flex sm:w-auto sm:gap-1">
      {NAV.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href} href={href} aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 py-2 text-center text-xs hover:text-wine min-[370px]:text-sm sm:px-3 ${active ? "border-wine font-semibold text-wine" : "border-transparent text-muted"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
