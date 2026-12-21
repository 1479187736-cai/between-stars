import { analyticsDay } from "./analytics-day";
import { campaignSlug, publicLanding, referrerHost } from "./traffic";

let current: { day: string; visitor: string; entry: Record<string, string | null> } | undefined;

function visitContext() {
  const day = analyticsDay();
  if (current?.day === day) return current;
  const key = "between-stars-daily-visit";
  const prefix = `${day}:`;
  let visitor = crypto.randomUUID();
  try {
    const stored = localStorage.getItem(key);
    if (stored?.startsWith(prefix)) visitor = stored.slice(prefix.length);
    else localStorage.setItem(key, prefix + visitor);
  } catch {
    // The in-memory ID still deduplicates activity in this page.
  }
  const params = new URLSearchParams(location.search);
  current = {
    day,
    visitor,
    entry: {
      source: campaignSlug(params.get("utm_source")),
      campaign: campaignSlug(params.get("utm_campaign")),
      referrer: referrerHost(document.referrer, location.hostname),
      landing: publicLanding(location.pathname),
    },
  };
  return current;
}

export function track(event: string) {
  try {
    const { visitor, entry } = visitContext();
    const payload = JSON.stringify({ event, visitor, entry });
    if (navigator.sendBeacon?.("/api/events", new Blob([payload], { type: "application/json" }))) return;
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never break the page.
  }
}
