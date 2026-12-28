import React from "react";
import { birthTimeNote } from "../reading-copy";
import { SCORE_BASELINE } from "../scoring";
import { Circle, Document, Line, Page, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import type { NatalChart, ReportData, SynastryAspect } from "../types";

const colors = {
  cream: "#FBFAFF",
  paper: "#FFFFFF",
  ink: "#221934",
  muted: "#5A5069",
  line: "#DFD6F2",
  wine: "#5729B4",
  gold: "#BF4C85",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.cream,
    color: colors.ink,
    paddingTop: 40,
    paddingBottom: 42,
    paddingHorizontal: 44,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.5,
  },
  topbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.7,
    borderBottomColor: colors.line,
    paddingBottom: 10,
    marginBottom: 26,
  },
  brand: { fontFamily: "Helvetica-Bold", fontSize: 13, letterSpacing: 2.2 },
  micro: { fontSize: 7, letterSpacing: 1.8, color: colors.muted, textTransform: "uppercase" },
  coverGrid: { flexDirection: "row", justifyContent: "space-between" },
  coverCopy: { width: "56%", paddingTop: 8 },
  coverChart: { width: "40%", alignItems: "center", justifyContent: "flex-start" },
  kicker: { fontSize: 8, letterSpacing: 2, color: colors.wine, textTransform: "uppercase", marginBottom: 14 },
  names: { fontFamily: "Helvetica-Bold", fontSize: 38, lineHeight: 1.05, marginBottom: 10 },
  ampersand: { fontFamily: "Helvetica-Oblique", color: colors.wine },
  themeTitle: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.15, marginTop: 4, marginBottom: 12 },
  summary: { fontSize: 9.8, color: colors.muted, lineHeight: 1.65, marginBottom: 18 },
  scoreRow: { flexDirection: "row", alignItems: "center", marginTop: 6, marginBottom: 14 },
  scoreRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  scoreNumber: { fontFamily: "Helvetica-Bold", fontSize: 27, lineHeight: 1 },
  scoreCaption: { fontSize: 7, letterSpacing: 1.4, color: colors.muted, textTransform: "uppercase", marginTop: 2 },
  scoreCopy: { flex: 1, fontSize: 8.4, color: colors.muted, lineHeight: 1.55 },
  placementRow: { flexDirection: "row", borderTopWidth: 0.7, borderTopColor: colors.line, marginTop: 20, paddingTop: 14 },
  placementCol: { width: "50%", paddingRight: 12 },
  placementName: { fontFamily: "Helvetica-Bold", fontSize: 13, marginBottom: 4 },
  placementLine: { fontSize: 8.2, color: colors.muted, marginBottom: 1.5 },
  legend: { flexDirection: "row", justifyContent: "center", marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 5 },
  dotA: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.wine, marginRight: 4 },
  dotB: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.gold, marginRight: 4 },
  legendText: { fontSize: 6.5, letterSpacing: 1, color: colors.muted, textTransform: "uppercase" },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 44,
    right: 44,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 6.5,
    letterSpacing: 1.4,
    color: colors.muted,
    textTransform: "uppercase",
  },
  pageTitle: { fontFamily: "Helvetica-Bold", fontSize: 23, lineHeight: 1.1, marginBottom: 5 },
  pageIntro: { fontSize: 8.6, color: colors.muted, marginBottom: 18, maxWidth: "78%", lineHeight: 1.55 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: {
    width: "48.5%",
    backgroundColor: colors.paper,
    borderWidth: 0.6,
    borderColor: colors.line,
    padding: 13,
    marginBottom: 12,
  },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  cardLabel: { fontSize: 7.2, letterSpacing: 1.3, textTransform: "uppercase", color: colors.wine, width: "70%" },
  cardScore: { fontFamily: "Helvetica-Bold", fontSize: 19, lineHeight: 1 },
  cardBody: { fontSize: 8.1, lineHeight: 1.5, color: colors.ink, marginBottom: 6 },
  cardAdvice: { fontSize: 7.8, lineHeight: 1.45, color: colors.wine },
  aspectBlock: {
    borderTopWidth: 0.7,
    borderTopColor: colors.line,
    paddingTop: 13,
    marginBottom: 15,
  },
  aspectHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 },
  aspectTitle: { fontFamily: "Helvetica-Bold", fontSize: 17 },
  aspectOrb: { fontSize: 7, letterSpacing: 1.2, color: colors.muted, textTransform: "uppercase" },
  aspectPattern: { fontSize: 8.6, lineHeight: 1.55, color: colors.ink, marginBottom: 8 },
  aspectCols: { flexDirection: "row" },
  aspectCol: { width: "50%", paddingRight: 10 },
  aspectColLabel: { fontSize: 6.6, letterSpacing: 1.4, color: colors.wine, textTransform: "uppercase", marginBottom: 3 },
  aspectColText: { fontSize: 7.9, lineHeight: 1.45, color: colors.muted },
  actionRow: { flexDirection: "row", marginBottom: 13, alignItems: "flex-start" },
  actionNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 0.8,
    borderColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  actionNumberText: { fontFamily: "Helvetica-Bold", fontSize: 11, lineHeight: 1, color: colors.wine },
  actionText: { flex: 1, fontSize: 9.2, lineHeight: 1.55, paddingTop: 2 },
  shareCard: {
    backgroundColor: colors.ink,
    color: colors.cream,
    padding: 24,
    marginTop: 20,
    marginBottom: 18,
  },
  shareBrand: { fontSize: 7, letterSpacing: 2.4, color: "#FFB6C5", textTransform: "uppercase", marginBottom: 14 },
  shareNames: { fontFamily: "Helvetica-Bold", fontSize: 29, lineHeight: 1.1, color: colors.cream, marginBottom: 10 },
  shareTheme: { fontFamily: "Helvetica-Oblique", fontSize: 12, lineHeight: 1.2, color: colors.cream, marginBottom: 18 },
  shareNameWrap: { marginBottom: 2 },
  shareThemeWrap: { marginBottom: 4 },
  shareBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  shareScore: { fontFamily: "Helvetica-Bold", fontSize: 36, color: colors.cream, lineHeight: 1 },
  shareMeta: { fontSize: 7, letterSpacing: 1.3, color: "#EDDDFF", textTransform: "uppercase", textAlign: "right" },
  disclaimer: { fontSize: 7.2, color: colors.muted, lineHeight: 1.5, marginTop: 10 },
  rule: { height: 0.7, backgroundColor: colors.line, marginVertical: 14 },
  insideStrip: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.7, borderTopColor: colors.line, marginTop: 30, paddingTop: 14 },
  insideItem: { width: "31%" },
  insideTitle: { fontSize: 6.6, letterSpacing: 1.4, color: colors.wine, textTransform: "uppercase", marginBottom: 4 },
  insideText: { fontSize: 8.1, lineHeight: 1.45, color: colors.muted },
  closing: { borderTopWidth: 0.7, borderTopColor: colors.line, marginTop: 8, paddingTop: 16 },
  closingText: { fontFamily: "Helvetica-Oblique", fontSize: 15, lineHeight: 1.5, color: colors.wine },
  legendBox: { borderTopWidth: 0.7, borderTopColor: colors.line, marginTop: 20, paddingTop: 12 },
  legendGrid: { flexDirection: "row", justifyContent: "space-between", marginTop: 7 },
  scoreLegendItem: { width: "31%" },
  legendLabel: { fontSize: 7, letterSpacing: 1.2, color: colors.wine, textTransform: "uppercase", marginBottom: 3 },
  legendBody: { fontSize: 7.8, lineHeight: 1.45, color: colors.muted },
});

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

function point(longitude: number, radius: number) {
  const rad = ((longitude - 90) * Math.PI) / 180;
  return { x: 125 + Math.cos(rad) * radius, y: 125 + Math.sin(rad) * radius };
}

function ChartMap({ chartA, chartB, aspects }: { chartA: NatalChart; chartB: NatalChart; aspects: SynastryAspect[] }) {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <View>
      <Svg width={236} height={236} viewBox="0 0 250 250">
        <Circle cx={125} cy={125} r={111} stroke={colors.line} strokeWidth={0.8} fill="none" />
        <Circle cx={125} cy={125} r={94} stroke={colors.line} strokeWidth={0.5} fill="none" />
        <Circle cx={125} cy={125} r={70} stroke={colors.line} strokeWidth={0.5} fill="none" />
        <Circle cx={125} cy={125} r={54} stroke={colors.line} strokeWidth={0.5} fill="none" />
        {ticks.map((tick) => {
          const outer = point(tick, 111);
          const inner = point(tick, tick % 90 === 0 ? 99 : 105);
          return (
            <Line
              key={tick}
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              stroke={colors.line}
              strokeWidth={tick % 90 === 0 ? 0.9 : 0.5}
            />
          );
        })}
        {aspects.map((aspect, index) => {
          const a = point(chartA.placements[aspect.aKey]?.longitude ?? 0, 94);
          const b = point(chartB.placements[aspect.bKey]?.longitude ?? 0, 70);
          return (
            <Line
              key={`${aspect.aKey}-${aspect.bKey}-${index}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={aspect.tone === "tension" ? colors.wine : colors.gold}
              strokeWidth={0.55}
              strokeOpacity={0.55}
            />
          );
        })}
        {Object.values(chartA.placements).map(({ key, longitude }) => {
          const a = point(longitude, 94);
          return <Circle key={key} cx={a.x} cy={a.y} r={2.6} fill={colors.wine} />;
        })}
        {Object.values(chartB.placements).map(({ key, longitude }) => {
          const b = point(longitude, 70);
          return <Circle key={key} cx={b.x} cy={b.y} r={2.2} fill={colors.gold} />;
        })}
        <Circle cx={125} cy={125} r={2} fill={colors.ink} />
      </Svg>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.dotA} />
          <Text style={styles.legendText}>{chartA.input.name}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.dotB} />
          <Text style={styles.legendText}>{chartB.input.name}</Text>
        </View>
      </View>
    </View>
  );
}

function Topbar() {
  return (
    <View style={styles.topbar}>
      <Text style={styles.brand}>BETWEEN STARS</Text>
      <Text style={styles.micro}>A private reading for two</Text>
    </View>
  );
}

function Footer() {
  return (
    <View style={styles.footer} fixed>
      <Text>Between Stars · Private report</Text>
      <Text>Entertainment &amp; self-reflection</Text>
    </View>
  );
}

export function ReportPdf({
  report,
  chartA,
  chartB,
  aspects,
}: {
  report: ReportData;
  chartA: NatalChart;
  chartB: NatalChart;
  aspects: SynastryAspect[];
}) {
  // Leave space for the chart and keep the default “You & Your person” on one line.
  const hasBreakdown = report.dimensions.every(d => d.contributions !== undefined);
  const nameLength = report.people.a.name.length + report.people.b.name.length + 3;
  const coverSize = Math.max(19, Math.min(38, Math.floor(445 / nameLength)));
  return (
    <Document
      title={`${report.people.a.name} & ${report.people.b.name} — Between Stars`}
      author="Between Stars"
      subject="A private synastry reading"
      creator="Between Stars"
    >
      <Page size="A4" style={styles.page}>
        <Topbar />
        <View style={styles.coverGrid}>
          <View style={styles.coverCopy}>
            <Text style={styles.kicker}>Relationship reading · {report.scores.overall}/100</Text>
            <Text style={[styles.names, { fontSize: coverSize }]}>
              {report.people.a.name} <Text style={styles.ampersand}>&amp;</Text> {report.people.b.name}
            </Text>
            <Text style={styles.themeTitle}>{report.theme.title}</Text>
            <Text style={styles.summary}>{truncate(report.theme.summary, 430)}</Text>
            <View style={styles.scoreRow}>
              <View style={styles.scoreRing}>
                <Text style={styles.scoreNumber}>{report.scores.overall}</Text>
                <Text style={styles.scoreCaption}>overall</Text>
              </View>
              <Text style={styles.scoreCopy}>
                {hasBreakdown ? "The overall score is a weighted average of the scored themes on page 2. These astrology rules offer prompts for reflection." : "This score is a symbolic reading of the angles between your charts. Use it for reflection."}
              </Text>
            </View>
          </View>
          <View style={styles.coverChart}>
            <ChartMap chartA={chartA} chartB={chartB} aspects={aspects} />
          </View>
        </View>

        {report.opening && (
          <View style={{ marginTop: 16, padding: 14, backgroundColor: "#F1EBFF" }}>
            <Text style={styles.kicker}>{report.scene === "ex" ? "For your journal" : "In your own words"}</Text>
            <Text style={{ fontFamily: "Helvetica-Oblique", fontSize: 15, lineHeight: 1.25, marginTop: 5 }}>
              “{report.opening.words}”
            </Text>
          </View>
        )}
        <View style={styles.placementRow}>
          <View style={styles.placementCol}>
            <Text style={styles.placementName}>{report.people.a.name}</Text>
            <Text style={styles.placementLine}>Sun · {report.people.a.sun}</Text>
            <Text style={styles.placementLine}>Moon · {report.people.a.moon}</Text>
            <Text style={styles.placementLine}>
              Rising · {report.timeKnown.a ? report.people.a.ascendant : "Time unknown"}
            </Text>
          </View>
          <View style={styles.placementCol}>
            <Text style={styles.placementName}>{report.people.b.name}</Text>
            <Text style={styles.placementLine}>Sun · {report.people.b.sun}</Text>
            <Text style={styles.placementLine}>Moon · {report.people.b.moon}</Text>
            <Text style={styles.placementLine}>
              Rising · {report.timeKnown.b ? report.people.b.ascendant : "Time unknown"}
            </Text>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          {birthTimeNote(report.timeKnown)}
        </Text>

        <View style={styles.insideStrip}>
          <View style={styles.insideItem}>
            <Text style={styles.insideTitle}>Six dimensions</Text>
            <Text style={styles.insideText}>Emotional connection, communication, attraction, intimacy, conflict repair and long-term rhythm.</Text>
          </View>
          <View style={styles.insideItem}>
            <Text style={styles.insideTitle}>Three aspects</Text>
            <Text style={styles.insideText}>Three cross-chart contacts, each with a gift and a growing edge.</Text>
          </View>
          <View style={styles.insideItem}>
            <Text style={styles.insideTitle}>{report.scene === "ex" ? "Three private reflections" : "Three things to try"}</Text>
            <Text style={styles.insideText}>{report.scene === "ex" ? "Three ways to reflect on your own, at your own pace." : "Small, specific experiments for the next few weeks — plus a share card."}</Text>
          </View>
        </View>
        <Footer />
      </Page>

      <Page size="A4" style={styles.page}>
        <Topbar />
        <Text style={styles.pageTitle}>Six dimensions of the connection</Text>
        <Text style={styles.pageIntro}>
          {hasBreakdown ? `Our scoring guide starts each theme at ${SCORE_BASELINE}, adds the weighted angles and rounds within 35–95. Time-sensitive angles count half. Each scored theme shows its largest adjustment. See the full calculation online.` : "Each theme uses weighted angles between the two charts. Time-sensitive angles count half."}
        </Text>
        <View style={styles.grid}>
          {report.dimensions.map((dimension) => (
            <View key={dimension.key} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.cardLabel}>{dimension.label}</Text>
                <Text style={styles.cardScore}>{report.scores.unmatched?.includes(dimension.key) ? "–" : dimension.score}</Text>
              </View>
              {dimension.contributions?.[0] && <Text style={{ fontSize: 7.6, color: colors.muted, marginBottom: 4 }}>
                {dimension.contributions[0].aspect.aLabel} {dimension.contributions[0].aspect.aspectLabel.toLowerCase()} {dimension.contributions[0].aspect.bLabel} · {dimension.contributions[0].points > 0 ? "+" : ""}{dimension.contributions[0].points.toFixed(2)} pts
              </Text>}
              <Text style={styles.cardBody}>{truncate(dimension.explanation, 330)}</Text>
              <Text style={styles.cardAdvice}>{truncate(dimension.advice, 240)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.legendBox}>
          <Text style={styles.insideTitle}>How to read the numbers</Text>
          <View style={styles.legendGrid}>
            <View style={styles.scoreLegendItem}>
              <Text style={styles.legendLabel}>75–95 · possible strength</Text>
              <Text style={styles.legendBody}>A natural resource. Protect it rather than perform it.</Text>
            </View>
            <View style={styles.scoreLegendItem}>
              <Text style={styles.legendLabel}>60–74 · mixed patterns</Text>
              <Text style={styles.legendBody}>Look for times when this feels easier or harder.</Text>
            </View>
            <View style={styles.scoreLegendItem}>
              <Text style={styles.legendLabel}>35–59 · growth area</Text>
              <Text style={styles.legendBody}>A question to explore together when tension comes up.</Text>
            </View>
          </View>
        </View>
        <Footer />
      </Page>

      <Page size="A4" style={styles.page}>
        <Topbar />
        <Text style={styles.pageTitle}>Three defining aspects</Text>
        <Text style={styles.pageIntro}>
          Three cross-chart contacts, each with a gift and a growing edge.
        </Text>
        {report.aspects.map((aspect, index) => (
          <View key={`${aspect.title}-${index}`} style={styles.aspectBlock}>
            <View style={styles.aspectHead}>
              <Text style={styles.aspectTitle}>{aspect.title}</Text>
              <Text style={styles.aspectOrb}>
                {aspect.orb} · {aspect.tone}
                {aspect.uncertain ? " · approximate time" : ""}
              </Text>
            </View>
            <Text style={styles.aspectPattern}>{truncate(aspect.pattern, 360)}</Text>
            <View style={styles.aspectCols}>
              <View style={styles.aspectCol}>
                <Text style={styles.aspectColLabel}>The gift</Text>
                <Text style={styles.aspectColText}>{truncate(aspect.gift, 300)}</Text>
              </View>
              <View style={styles.aspectCol}>
                <Text style={styles.aspectColLabel}>{report.scene === "ex" ? "Looking back" : "The friction"}</Text>
                <Text style={styles.aspectColText}>{truncate(aspect.friction, 300)}</Text>
              </View>
            </View>
          </View>
        ))}
        <View style={styles.closing}>
          <Text style={styles.closingText}>
            “The goal is not to agree on everything. It is to recognize the pattern sooner.”
          </Text>
        </View>
        <Footer />
      </Page>

      <Page size="A4" style={styles.page}>
        <Topbar />
        <Text style={styles.pageTitle}>{report.scene === "ex" ? "Three private reflections" : "Three things to try"}</Text>
        <Text style={styles.pageIntro}>
          {report.scene === "ex"
            ? "Pick one prompt to explore on your own. You can leave the rest for another day."
            : "Specific, low-effort experiments for the next few weeks. Choose one and see what shifts."}
        </Text>
        {report.actions.map((action, index) => (
          <View key={action} style={styles.actionRow}>
            <View style={styles.actionNumber}>
              <Text style={styles.actionNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.actionText}>{truncate(action, 320)}</Text>
          </View>
        ))}

        <View style={styles.rule} />
        <Text style={styles.kicker}>Your share card</Text>
        <View style={styles.shareCard}>
          <Text style={styles.shareBrand}>Between Stars</Text>
          <View style={styles.shareNameWrap}>
            <Text style={styles.shareNames}>{report.theme.title}</Text>
          </View>
          <View style={styles.shareThemeWrap}>
            <Text style={styles.shareTheme}>{report.scene ? report.share.summary : "A reading for two"}</Text>
          </View>
          <View style={styles.shareBottom}>
            <Text style={styles.shareScore}>{report.scores.overall}</Text>
            <Text style={styles.shareMeta}>
              A private reading for two{"\n"}betweenstars.cc
            </Text>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          This report is for entertainment and self-reflection. It is not a prediction of specific events,
          and it is not a substitute for professional advice. Astrology is a symbolic language; use what is
          useful and leave the rest. Your birth details are not included on the share card.
        </Text>
        <View style={styles.closing}>
          <Text style={styles.closingText}>
            “Come back to this page in a month. The chart will not change; you will.”
          </Text>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}
