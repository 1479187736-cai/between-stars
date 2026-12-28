import { personalize } from "./personalize";
import { sceneForTopic } from "./scenes";
import { buildTemplateReport } from "./interpretation";
import { writeInterpretation } from "./llm";
import { getOrder, updateOrder } from "./store";
import { alertOperator } from "./alerts";
import type { Order } from "./types";

const inFlight = new Set<string>();

function isRevoked(status: Order["status"]) {
  return status === "refunded" || status === "disputed";
}

export async function generateReport(orderId: string): Promise<Order | null> {
  const order = getOrder(orderId);
  if (!order) return null;
  if (isRevoked(order.status)) return order;
  if (order.status === "ready" && order.report) return order;
  if (inFlight.has(orderId)) return order;

  inFlight.add(orderId);
  try {
    updateOrder(orderId, { status: "generating", error: undefined });

    const started = getOrder(orderId);
    if (!started) return null;
    if (isRevoked(started.status)) return started;

    const base = buildTemplateReport(order.chartA, order.chartB, order.topAspects, order.scores);
    const interpreted = await writeInterpretation(
      order.chartA,
      order.chartB,
      order.topAspects,
      order.scores,
      base,
    );
    const report = personalize(
      interpreted ?? base,
      order.scene ?? sceneForTopic(order.topic),
      order.chartA.input.date,
      order.chartB.input.date,
    );

    // A refund or chargeback can land while the model is writing.
    // Never re-open a revoked report.
    const latest = getOrder(orderId);
    if (!latest) return null;
    if (isRevoked(latest.status)) return latest;

    return updateOrder(orderId, {
      status: "ready",
      report,
      error: undefined,
    });
  } catch (error) {
    const latest = getOrder(orderId);
    if (latest && isRevoked(latest.status)) return latest;
    const message = error instanceof Error ? error.message : "Report generation failed";
    void alertOperator(`Report generation failed for order ${orderId}: ${message}`);
    return updateOrder(orderId, { status: "failed", error: message });
  } finally {
    inFlight.delete(orderId);
  }
}

// Operator-only: rebuild a report that is already paid for. Refuses previews,
// pending payments, refunds and chargebacks.
export async function regenerateReport(orderId: string): Promise<Order | null> {
  const order = getOrder(orderId);
  if (!order || isRevoked(order.status)) return null;
  if (order.status === "preview" || order.status === "pending") return null;

  updateOrder(orderId, { status: "paid", report: undefined, error: undefined });
  return generateReport(orderId);
}
