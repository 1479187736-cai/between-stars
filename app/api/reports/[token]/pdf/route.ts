import { getOrderByToken, recordEvent } from "@/lib/store";
import { renderReportPdf } from "@/lib/pdf/render";

export const runtime = "nodejs";

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "report";
}

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const order = getOrderByToken(token);

  if (!order || order.status !== "ready" || !order.report) {
    return new Response("Report is not ready.", { status: 404 });
  }

  recordEvent("pdf_download");
  const buffer = await renderReportPdf(order.report, order.chartA, order.chartB, order.topAspects);
  const filename = `between-stars-${slug(order.report.people.a.name)}-${slug(order.report.people.b.name)}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
