import { existsSync } from "node:fs";
import { appUrl } from "../lib/config.ts";
import { findOrdersByEmail, getOrder } from "../lib/store.ts";

// Operator-only helper: find an order and print the links to resend manually.
// Usage:
//   npm run order:lookup -- --email buyer@example.com
//   npm run order:lookup -- --order <order-id>

const envFile = [".env.local", ".env"].find((file) => existsSync(file));
if (envFile) {
  try {
    process.loadEnvFile(envFile);
  } catch {
    // Older Node versions ignore the file; exported env vars still work.
  }
}

const args = process.argv.slice(2);
const valueAfter = (flag: string) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};

const email = valueAfter("--email");
const orderId = valueAfter("--order");

if (!email && !orderId) {
  console.error("Usage: npm run order:lookup -- --email buyer@example.com");
  console.error("       npm run order:lookup -- --order <order-id>");
  process.exit(1);
}

const found = orderId ? getOrder(orderId) : null;
const orders = orderId ? (found ? [found] : []) : findOrdersByEmail(email!);

if (orders.length === 0) {
  console.log("No matching orders.");
  process.exit(0);
}

const base = appUrl();
for (const order of orders) {
  const successUrl = `${base}/success/${order.id}?token=${order.accessToken}`;
  const reportUrl = order.status === "ready" ? `${base}/report/${order.accessToken}` : "-";
  const pdfUrl = order.status === "ready" ? `${base}/api/reports/${order.accessToken}/pdf` : "-";

  console.log("");
  console.log(`Order:   ${order.id}`);
  console.log(`Status:  ${order.status}`);
  console.log(`People:  ${order.chartA.input.name} & ${order.chartB.input.name}`);
  console.log(`Email:   ${order.email ?? "(not provided)"}`);
  console.log(`Created: ${order.createdAt}`);
  console.log(`Success: ${successUrl}`);
  console.log(`Report:  ${reportUrl}`);
  console.log(`PDF:     ${pdfUrl}`);
}
