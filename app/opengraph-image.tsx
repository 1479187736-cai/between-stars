import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Between Stars — Two charts. One deeper connection.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          padding: 72,
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ fontSize: 20, letterSpacing: 8, color: "#6C2B35" }}>BETWEEN STARS</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, maxWidth: 900 }}>
            Two charts. One deeper connection.
          </div>
          <div style={{ marginTop: 26, fontSize: 26, color: "#6F675D", maxWidth: 760, lineHeight: 1.4 }}>
            A private, instant synastry report for two people. Real calculations, a beautiful PDF, one-time
            $9.90.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: "#6F675D" }}>
          <div>betweenstars.studio</div>
          <div>Entertainment & self-reflection</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
