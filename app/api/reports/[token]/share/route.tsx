import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { chartReading } from "@/lib/connection";
import { scenes } from "@/lib/scenes";
import { ImageStarChart } from "@/components/StarChart";
import { getOrderByToken, recordEvent } from "@/lib/store";
import type { DimensionKey, ReportData } from "@/lib/types";

export const runtime = "nodejs";

const mark = `data:image/png;base64,${readFileSync(join(process.cwd(), "public", "brand-mark.png")).toString("base64")}`;
const color = { paper: "#FFFAF9", ink: "#281722", wine: "#9B203E", muted: "#64535A", rule: "#E6D5D9", blush: "#FBE5EB" };
const cardCopy: Record<DimensionKey, { strength: string; growth: string; question: string }> = {
  emotional: {
    strength: "We pick up on how the other feels",
    growth: "We’re learning to ask for comfort",
    question: "When you’re having a hard day, what kind of comfort actually helps?",
  },
  communication: {
    strength: "We always find something to talk about",
    growth: "Listening before we reply takes practice",
    question: "What do you wish I understood before I jump in with a reply?",
  },
  attraction: {
    strength: "The spark comes easily",
    growth: "We’re finding new ways to bring back the spark",
    question: "What’s one thing we did early on that you’d love to do again?",
  },
  intimacy: {
    strength: "It feels easy to open up",
    growth: "We’re learning to let each other in",
    question: "What makes it easier for you to tell me what you really need?",
  },
  conflict: {
    strength: "We find our way back after a fight",
    growth: "Making up takes practice",
    question: "After a disagreement, what helps you feel like we’re on the same side?",
  },
  longTerm: {
    strength: "We’re good at building routines together",
    growth: "We’re still finding a rhythm that fits",
    question: "What’s one small ritual you’d actually enjoy keeping together?",
  },
};

function getHighlights(report: ReportData) {
  const { points: [strength, growth], contrast } = chartReading(report.scores);
  const even = !contrast;
  if (report.scene === "ex" || report.scene === "crush") {
    return { strength, growth, even, insight: report.share.summary, storyTitle: report.share.summary, question: scenes[report.scene].question };
  }
  const firstContact = report.aspects.find((aspect) => !aspect.uncertain);
  // Use a complete thought, or fall back to copy for the actual leading dimension.
  const firstSentence = firstContact?.gift.trim().match(/^.+?[.!?](?=\s|$)/)?.[0];
  return {
    strength,
    growth,
    storyTitle: even ? "Our relationship in two charts." : `${cardCopy[strength.key].strength}.\n${cardCopy[growth.key].growth}.`,
    insight: firstSentence && firstSentence.length <= 125
      ? firstSentence
      : even ? "Small rituals give you a chance to notice what works for both of you."
        : `${cardCopy[strength.key].strength}.`,
    question: cardCopy[growth.key].question,
    even,
  };
}

const labelStyle = { fontSize: 21, color: color.wine, letterSpacing: 2 };
const line = { borderTop: `1px solid ${color.rule}` };

export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const order = getOrderByToken(token);
  if (!order || order.status !== "ready" || !order.report) {
    return new Response("Share card is not ready.", { status: 404 });
  }

  const options = new URL(request.url).searchParams;
  const story = options.get("format") === "story";
  const download = options.get("download") === "1";
  const report = order.report;
  const names = options.get("names") === "1" ? report.share.headline : "";
  const { strength, growth, insight, question, storyTitle, even } = getHighlights(report);
  const chart = <ImageStarChart chartA={order.chartA} chartB={order.chartB} aspects={order.topAspects} score={report.share.score} />;

  if (options.get("preview") !== "1") recordEvent("share_card");

  const personal = report.scene === "ex" || report.scene === "crush";
  const image = (
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column",
      background: color.paper, color: color.ink, padding: story ? "195px 76px 240px" : "57px 62px",
      fontSize: 28,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: story ? 28 : 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13, ...labelStyle }}>
          <img src={mark} width={38} height={38} alt="" />
          <div style={{ display: "flex" }}>BETWEEN STARS</div>
        </div>
        <div style={{ display: "flex", fontSize: 20, color: color.muted }}>{story ? "Relationship reading" : "For two"}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-between", ...line, paddingTop: story ? 36 : 25 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: story ? 20 : 15 }}>
          {names ? (
            <div style={{ fontSize: names.length > 40 ? 23 : 28, lineHeight: 1.12, color: color.wine, wordBreak: "break-word" }}>{names}</div>
          ) : null}
          <div style={{ fontSize: story ? 26 : 22, color: color.muted, wordBreak: "break-word" }}>{report.theme.title}</div>
          {story ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {storyTitle.split("\n").map((title, index) => (
                <div key={title + index} style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.04, color: index === 0 ? color.ink : color.wine }}>{title}</div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: insight.length > 92 ? 39 : 46, fontWeight: 700, lineHeight: 1.1 }}>{insight}</div>
          )}
        </div>

        {story && !even ? (
          <div style={{ display: "flex", gap: 34, paddingTop: 22, paddingBottom: 26, ...line }}>
            {[strength, growth].map((dimension) => (
              <div key={dimension.key} style={{ flex: 1, display: "flex", alignItems: "center", gap: 15, fontSize: 24 }}>
                <span style={{ color: color.wine, fontSize: 40, fontWeight: 700 }}>{dimension.score}</span>
                <span>{dimension.label}</span>
              </div>
            ))}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "center", flexShrink: 0 }}>
          <div style={{ display: "flex", width: story ? 680 : 505, height: story ? 437 : 325 }}>{chart}</div>
        </div>

        <div style={{
          display: "flex", flexDirection: "column", gap: 11,
          background: story ? color.wine : color.blush, color: story ? color.paper : color.ink,
          padding: story ? "29px 34px 34px" : "22px 26px 25px",
        }}>
          <div style={{ ...labelStyle, color: story ? "#FFDEE6" : color.wine }}>{personal ? "For reflection" : story ? "Tell us what you see" : "A question for us"}</div>
          <div style={{ fontSize: story ? 40 : 33, lineHeight: 1.17, fontWeight: 700 }}>{story && !personal ? "What part of this feels most like us?" : question}</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: story ? 32 : 22 }}>
        <div style={{ display: "flex", fontSize: 19, color: color.muted }}>For self-reflection</div>
        <div style={{ display: "flex", fontSize: 22, color: color.wine }}>betweenstars.cc</div>
      </div>
    </div>
  );

  return new ImageResponse(image, {
    width: 1080,
    height: story ? 1920 : 1080,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...(download ? { "Content-Disposition": `attachment; filename="between-stars-${story ? "story" : "square"}.png"` } : {}),
    },
  });
}
