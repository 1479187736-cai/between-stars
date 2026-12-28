import { z } from "zod";
import type { NatalChart, ReportData, Scores, SynastryAspect } from "./types";
import { signLabel } from "./astrology";
import { DIMENSION_LABELS, DIMENSION_ORDER } from "./interpretation";

const DimensionText = z.object({
  key: z.enum(["emotional", "communication", "attraction", "intimacy", "conflict", "longTerm"]),
  explanation: z.string().min(40).max(700),
  advice: z.string().min(25).max(500),
});

const AspectText = z.object({
  // The model may echo the aspect title back, but it is never used: the title
  // is derived from the calculated chart so a renamed aspect cannot contradict
  // the angle and strength shown next to it.
  title: z.string().max(120).optional(),
  pattern: z.string().min(30).max(600),
  gift: z.string().min(20).max(500),
  friction: z.string().min(20).max(500),
});

const LlmReport = z.object({
  theme: z.object({
    title: z.string().min(3).max(80),
    summary: z.string().min(60).max(700),
  }),
  dimensions: z.array(DimensionText).length(6),
  aspects: z.array(AspectText).length(3),
  actions: z.array(z.string().min(20).max(400)).length(3),
  share: z.object({
    summary: z.string().min(30).max(300),
  }),
});

function compactAspect(aspect: SynastryAspect) {
  return {
    pair: `${aspect.aLabel} ${aspect.aspectLabel} ${aspect.bLabel}`,
    orb: aspect.orb,
    tone: aspect.tone,
    strength: aspect.strength,
    stability: aspect.stability ?? 1,
  };
}

export async function writeInterpretation(
  chartA: NatalChart,
  chartB: NatalChart,
  aspects: SynastryAspect[],
  scores: Scores,
  base: ReportData,
): Promise<ReportData | null> {
  if (!process.env.OPENAI_API_KEY) return null;

  const dimensions = base.dimensions;
  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const prompt = {
    task: "Write warm, specific relationship-report copy from real astrology calculations. Do not change scores. Do not predict breakups, affairs, marriage, pregnancy, or any certain event. No medical, legal, or financial advice. Keep the tone elegant, grounded, and non-deterministic. If an aspect has stability below 1, describe it as approximate rather than certain.",
    brand: "Between Stars",
    voice: "Premium magazine meets a perceptive friend. Short sentences. Concrete images. No generic filler. No 'soulmate' or 'twin flame' language.",
    // Names are intentionally replaced with neutral labels: the model only needs the chart data.
    people: {
      a: {
        name: "Person A",
        sun: signLabel(chartA, "sun"),
        moon: signLabel(chartA, "moon"),
        ascendant: chartA.timeKnown ? chartA.ascendant.sign : null,
        venus: signLabel(chartA, "venus"),
        mars: signLabel(chartA, "mars"),
      },
      b: {
        name: "Person B",
        sun: signLabel(chartB, "sun"),
        moon: signLabel(chartB, "moon"),
        ascendant: chartB.timeKnown ? chartB.ascendant.sign : null,
        venus: signLabel(chartB, "venus"),
        mars: signLabel(chartB, "mars"),
      },
    },
    scores,
    dimensions: dimensions.map((d) => ({ key: d.key, label: d.label, score: d.score, baseline: d.explanation, baselineAdvice: d.advice })),
    aspects: aspects.slice(0, 3).map(compactAspect),
    requirements: {
      theme: "Return a 2-6 word title and a 2-3 sentence summary. Illustrate the strongest dimension with an everyday moment. End with a question about the weakest dimension.",
      dimensions: `Return exactly 6 items in this key order: ${DIMENSION_ORDER.join(", ")}. Each explanation 2-3 sentences. Give each dimension a different everyday situation. Each advice item should offer a specific action or a phrase to try in 1-2 sentences. Use the baseline as raw material. Describe possible everyday experiences as prompts. Keep all planet names, aspects and numerical claims out of the prose. The app displays the verified calculation separately.`,
      aspects:
        "Return exactly 3 items in the same order as the provided aspects. Each has pattern, gift, friction. Never rename an aspect: the title is calculated and must stay exactly as given. Pattern 2-3 sentences. Gift and friction 1-2 sentences each.",
      actions: "Return exactly 3 concrete actions. Each 1-2 sentences. No vague advice like 'communicate better'.",
      share: "One 1-2 sentence shareable summary. No birth data.",
    },
    labels: DIMENSION_LABELS,
    timeNote: "A sign range such as Cancer–Leo means the planet changed sign during the unknown birth day. Describe that placement as approximate, not exact.",
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are the lead writer for a premium relationship-astrology product. You return only valid JSON. You never invent chart data, scores, or aspects.",
          },
          { role: "user", content: JSON.stringify(prompt) },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = LlmReport.safeParse(JSON.parse(content));
    if (!parsed.success) return null;

    const byKey = new Map(parsed.data.dimensions.map((d) => [d.key, d]));
    const mergedDimensions = DIMENSION_ORDER.map((key) => {
      const baseDimension = dimensions.find((d) => d.key === key)!;
      if (baseDimension.contributions?.length === 0) return baseDimension;
      const generated = byKey.get(key);
      return {
        ...baseDimension,
        explanation: generated?.explanation ?? baseDimension.explanation,
        advice: generated?.advice ?? baseDimension.advice,
      };
    });

    return {
      ...base,
      theme: parsed.data.theme,
      dimensions: mergedDimensions,
      aspects: base.aspects.map((aspect, index) => {
        const generated = parsed.data.aspects[index];
        if (!generated) return aspect;
        // Keep the calculated title, angle and strength; the model only writes prose.
        return {
          ...aspect,
          pattern: generated.pattern,
          gift: generated.gift,
          friction: generated.friction,
        };
      }),
      actions: parsed.data.actions,
      share: { ...base.share, summary: parsed.data.share.summary },
      interpretationMode: "llm",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
