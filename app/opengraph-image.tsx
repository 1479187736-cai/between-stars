import { ImageResponse } from "next/og";
import { ImageStarChart } from "@/components/StarChart";
import { getSample } from "@/lib/sample";

export const runtime = "nodejs";
export const alt = "Between Stars — Two charts. The space between them, made readable.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const sample = getSample();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F7F2E7",
          color: "#1E1B18",
          padding: 56,
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 8, color: "#6C2B35" }}>BETWEEN STARS</div>
          <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>SYNASTRY, MADE READABLE</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
            <div style={{ display: "flex", fontSize: 62, lineHeight: 1.04 }}>
              Two charts. The space between them, made readable.
            </div>
            <div style={{ display: "flex", marginTop: 24, fontSize: 22, color: "#6F675D", lineHeight: 1.4 }}>
              Real cross-chart contacts. A private reading in plain English. One-time $9.90.
            </div>
          </div>
          <div style={{ display: "flex", width: 400, height: 258 }}>
            <ImageStarChart
              chartA={sample.chartA}
              chartB={sample.chartB}
              aspects={sample.aspects}
              score={sample.report.scores.overall}
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, color: "#6F675D" }}>
          <div style={{ display: "flex" }}>GOLD · SUPPORT&nbsp;&nbsp; WINE · FRICTION</div>
          <div style={{ display: "flex" }}>A reading, never a verdict</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
