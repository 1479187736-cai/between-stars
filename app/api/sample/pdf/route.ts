import { getSample } from "@/lib/sample";
import { renderReportPdf } from "@/lib/pdf/render";

export const runtime = "nodejs";

export async function GET() {
  const sample = getSample();
  const buffer = await renderReportPdf(sample.report, sample.chartA, sample.chartB, sample.aspects);
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="between-stars-sample.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
