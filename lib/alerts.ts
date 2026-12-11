export async function alertOperator(message: string) {
  const url = process.env.ALERT_WEBHOOK_URL;
  if (!url) return;
  const text = `[Between Stars] ${message}`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Works with Slack (`text`) and Discord (`content`) style webhooks.
      body: JSON.stringify({ text, content: text }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Alerting must never break the request it is reporting on.
  }
}
