import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { ReportPdf } from "./ReportPdf";
import type { NatalChart, ReportData, SynastryAspect } from "../types";

export async function renderReportPdf(
  report: ReportData,
  chartA: NatalChart,
  chartB: NatalChart,
  aspects: SynastryAspect[],
) {
  return renderToBuffer(
    <ReportPdf report={report} chartA={chartA} chartB={chartB} aspects={aspects} />,
  );
}
