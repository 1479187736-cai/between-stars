import { existsSync } from "node:fs";
import { retention } from "../lib/config.ts";
import {
  purgeEventCounters,
  purgeExpiredOrders,
  purgeWebhookEvents,
} from "../lib/store.ts";

// Daily retention job. Run from cron after the database backup.
// Usage: npm run retention

const envFile = [".env.local", ".env"].find((file) => existsSync(file));
if (envFile) {
  try {
    process.loadEnvFile(envFile);
  } catch {
    // Older Node versions ignore the file; exported env vars still work.
  }
}

const policy = retention();
const orders = purgeExpiredOrders(policy.previewDays, policy.paidDays);
const webhooks = purgeWebhookEvents(policy.webhookDays);
const events = purgeEventCounters(policy.eventDays, policy.visitorDays);

console.log(
  [
    `Retention: preview ${policy.previewDays}d, closed ${policy.paidDays}d,`,
    `webhooks ${policy.webhookDays}d, counters ${policy.eventDays}d, visits ${policy.visitorDays}d.`,
  ].join(" "),
);
console.log(`Removed ${orders} orders, ${webhooks} webhook rows, ${events} counter rows.`);
