import { existsSync } from "node:fs";
import { TaxCategory, WaffoPancake } from "@waffo/pancake-ts";
import { PRODUCT } from "../lib/config.ts";

// Load the local env file so the script matches `next dev` or the systemd service.
const envFile = [".env.local", ".env"].find((file) => existsSync(file));
if (envFile) {
  try {
    process.loadEnvFile(envFile);
  } catch {
    // Older Node versions ignore the file; exported env vars still work.
  }
}

const storeId = process.env.WAFFO_STORE_ID || "STO_6HC2tdHPwtBIPBVmEE7p2N";
const merchantId = process.env.WAFFO_MERCHANT_ID;
const privateKey = process.env.WAFFO_PRIVATE_KEY
  ? process.env.WAFFO_PRIVATE_KEY.replace(/\\n/g, "\n")
  : process.env.WAFFO_PRIVATE_KEY_BASE64
    ? Buffer.from(process.env.WAFFO_PRIVATE_KEY_BASE64, "base64").toString("utf8")
    : undefined;

if (!merchantId || !privateKey) {
  console.error(
    "Set WAFFO_MERCHANT_ID and either WAFFO_PRIVATE_KEY (PEM) or WAFFO_PRIVATE_KEY_BASE64 before running this script.",
  );
  process.exit(1);
}

const client = new WaffoPancake({ merchantId, privateKey });

async function main() {
  let productId = process.env.WAFFO_PRODUCT_ID;

  if (productId) {
    console.log(`Using existing product ${productId}`);
  } else {
    const { product } = await client.onetimeProducts.create({
      storeId,
      name: "Between Stars — Synastry Report",
      description:
        "A one-time, private synastry reading for two people: six scored dimensions, three defining aspects and three practical experiments.",
      prices: { [PRODUCT.currency]: { amount: (PRODUCT.priceCents / 100).toFixed(2), taxCategory: TaxCategory.DigitalGoods } },
      metadata: { product: "synastry-report" },
    });
    productId = product.id;
    console.log(`Created product ${product.id}`);

    await client.onetimeProducts.publish({ id: product.id });
    console.log(`Published product ${product.id}`);
  }

  if (process.env.WAFFO_WEBHOOK_URL && process.env.WAFFO_WEBHOOK_ADD === "1") {
    const { webhook } = await client.webhooks.add({
      storeId,
      channel: "http",
      url: process.env.WAFFO_WEBHOOK_URL,
      events: ["order.completed", "refund.succeeded", "chargeback.filed", "chargeback.updated"],
      testMode: process.env.WAFFO_ENV === "test",
    });
    console.log(`Registered webhook ${webhook.id}`);
  }

  console.log("\nAdd this to your environment:");
  console.log(`WAFFO_STORE_ID=${storeId}`);
  console.log(`WAFFO_PRODUCT_ID=${productId}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
