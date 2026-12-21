"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

export function TrackVisitor() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return;
    function recordVisit() {
      track("daily_visit");
    }
    recordVisit();
    window.addEventListener("pageshow", recordVisit);
    return () => window.removeEventListener("pageshow", recordVisit);
  }, [pathname]);

  return null;
}
