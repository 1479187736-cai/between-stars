export function track(event: string, visitor?: string) {
  try {
    const payload = JSON.stringify({ event, visitor });
    if (navigator.sendBeacon?.("/api/events", new Blob([payload], { type: "application/json" }))) {
      return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never break the page.
  }
}
