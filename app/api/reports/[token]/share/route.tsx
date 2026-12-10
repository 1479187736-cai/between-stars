import { ImageResponse } from "next/og";
import { getOrderByToken, recordEvent } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const order = getOrderByToken(token);
  if (!order || order.status !== "ready" || !order.report) {
    return new Response("Share card is not ready.", { status: 404 });
  }

  const report = order.report;
  const score = report.share.score;
  recordEvent("share_card");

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
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 760,
            height: 760,
            borderRadius: 380,
            border: "1px solid #DCD1BF",
            left: 160,
            top: 160,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: 280,
            border: "1px solid #DCD1BF",
            left: 260,
            top: 260,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 8, color: "#6C2B35" }}>BETWEEN STARS</div>
          <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>A PRIVATE READING FOR TWO</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#6C2B35", letterSpacing: 4, marginBottom: 24 }}>
            {score}/100
          </div>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1, marginBottom: 24 }}>{report.share.headline}</div>
          <div style={{ display: "flex", fontSize: 34, color: "#6C2B35", marginBottom: 26 }}>{report.theme.title}</div>
          <div style={{ display: "flex", fontSize: 20, lineHeight: 1.5, color: "#6F675D", maxWidth: 760 }}>
            {report.share.summary.length > 170
              ? `${report.share.summary.slice(0, 170).replace(/\s+\S*$/, "")}...`
              : report.share.summary}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>BETWEEN STARS</div>
          <div style={{ display: "flex", fontSize: 14, color: "#6F675D" }}>Entertainment & self-reflection</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } },
  );
}
