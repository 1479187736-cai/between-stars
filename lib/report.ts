import { buildTemplateReport } from "./interpretation";
import { writeInterpretation } from "./llm";
import { getOrder, updateOrder } from "./store";
import type { Order } from "./types";

const inFlight = new Set<string>();

export async function generateReport(orderId: string): Promise<Order | null> {
  const order = getOrder(orderId);
  if (!order) return null;
  if (order.status === "ready" && order.report) return order;
  if (inFlight.has(orderId)) return order;

  inFlight.add(orderId);
  try {
    updateOrder(orderId, { status: "generating", error: undefined });

    const base = buildTemplateReport(order.chartA, order.chartB, order.topAspects, order.scores);
    const interpreted = await writeInterpretation(
      order.chartA,
      order.chartB,
      order.topAspects,
      order.scores,
      base,
    );
    const report = interpreted ?? base;

    return updateOrder(orderId, {
      status: "ready",
      report,
      error: undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Report generation failed";
    return updateOrder(orderId, { status: "failed", error: message });
  } finally {
    inFlight.delete(orderId);
  }
}
