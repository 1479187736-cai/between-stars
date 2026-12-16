"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { analyticsDay } from "@/lib/analytics-day";
import { track } from "@/lib/track";

export function TrackVisitor() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return;

    function recordVisit() {
      try {
        const day = analyticsDay();
        const stored = localStorage.getItem("between-stars-daily-visit");
        const prefix = `${day}:`;
        if (stored?.startsWith(prefix)) {
          track("daily_visit", stored.slice(prefix.length));
          return;
        }
        const visitor = crypto.randomUUID();
        localStorage.setItem("between-stars-daily-visit", prefix + visitor);
        track("daily_visit", visitor);
      } catch {
        // If local storage is unavailable, a page view can't reliably be deduplicated.
      }
    }

    recordVisit();
    window.addEventListener("pageshow", recordVisit);
    return () => window.removeEventListener("pageshow", recordVisit);
  }, [pathname]);

  return null;
}
