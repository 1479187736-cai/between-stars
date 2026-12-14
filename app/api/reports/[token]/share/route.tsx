import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ImageStarChart } from "@/components/StarChart";
import { getOrderByToken, recordEvent } from "@/lib/store";

export const runtime = "nodejs";

// satori cannot nest <svg>, so the header mark is shipped as a small PNG and
// inlined as a data URI. public/brand-mark.png is generated from BrandMark.tsx.
const MARK_SRC = `data:image/png;base64,${readFileSync(
  join(process.cwd(), "public", "brand-mark.png"),
).toString("base64")}`;

function clamp(text: string, limit: number) {
  return text.length > limit ? `${text.slice(0, limit).replace(/\s+\S*$/, "")}...` : text;
}

export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const order = getOrderByToken(token);
  if (!order || order.status !== "ready" || !order.report) {
    return new Response("Share card is not ready.", { status: 404 });
  }

  const story = new URL(request.url).searchParams.get("format") === "story";
  const report = order.report;
  const score = report.share.score;
  const summary = clamp(report.share.summary, story ? 220 : 150);
  const headline = clamp(report.share.headline, 90);
  // Long names should shrink rather than overflow the card.
  const headlineSize = story
    ? headline.length > 56
      ? 58
      : headline.length > 36
        ? 72
        : 88
    : headline.length > 44
      ? 44
      : headline.length > 28
        ? 56
        : 76;
  recordEvent("share_card");

  const chart = (
    <ImageStarChart
      chartA={order.chartA}
      chartB={order.chartB}
      aspects={order.topAspects}
      score={score}
    />
  );

  const image = story ? (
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={MARK_SRC} width={40} height={40} alt="" />
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, color: "#6C2B35" }}>BETWEEN STARS</div>
        </div>
        <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>SYNASTRY</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#6C2B35", marginBottom: 18 }}>
          {score}/100
        </div>
        <div style={{ display: "flex", fontSize: headlineSize, lineHeight: 1.02, marginBottom: 26 }}>
          {headline}
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "#6C2B35", marginBottom: 24 }}>
          {report.theme.title}
        </div>
        <div style={{ display: "flex", fontSize: 27, lineHeight: 1.5, color: "#6F675D" }}>{summary}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(30,27,24,0.15)",
            paddingTop: 20,
            fontSize: 14,
            letterSpacing: 4,
            color: "#6F675D",
          }}
        >
          <div style={{ display: "flex" }}>THE TWO-CHART MAP</div>
          <div style={{ display: "flex" }}>GOLD · SUPPORT&nbsp;&nbsp; WINE · FRICTION</div>
        </div>
        <div style={{ display: "flex", width: "100%", height: 560 }}>{chart}</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, color: "#6F675D" }}>
        <div style={{ display: "flex" }}>Entertainment &amp; self-reflection</div>
        <div style={{ display: "flex" }}>betweenstars.studio</div>
      </div>
    </div>
  ) : (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F7F2E7",
        color: "#1E1B18",
        padding: 64,
        fontFamily: "Georgia, serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src={MARK_SRC} width={34} height={34} alt="" />
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 8, color: "#6C2B35" }}>BETWEEN STARS</div>
        </div>
        <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>THE SPACE BETWEEN, MADE READABLE</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 500 }}>
          <div style={{ display: "flex", fontSize: 26, color: "#6C2B35", letterSpacing: 4, marginBottom: 22 }}>
            {score}/100
          </div>
          <div style={{ display: "flex", fontSize: headlineSize, lineHeight: 1.05, marginBottom: 24 }}>{headline}</div>
          <div style={{ display: "flex", fontSize: 32, color: "#6C2B35", marginBottom: 24 }}>{report.theme.title}</div>
          <div style={{ display: "flex", fontSize: 19, lineHeight: 1.5, color: "#6F675D" }}>{summary}</div>
        </div>
        <div style={{ display: "flex", width: 400, height: 258 }}>{chart}</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 14, letterSpacing: 4, color: "#6F675D" }}>GOLD · SUPPORT&nbsp;&nbsp; WINE · FRICTION</div>
        <div style={{ display: "flex", fontSize: 14, color: "#6F675D" }}>Entertainment & self-reflection</div>
      </div>
    </div>
  );

  return new ImageResponse(image, {
    width: 1080,
    height: story ? 1920 : 1080,
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
