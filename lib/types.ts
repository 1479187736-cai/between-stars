export type ZodiacKey =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export type BirthInput = {
  name: string;
  date: string;
  time: string;
  timeKnown: boolean;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type PlanetKey =
  | "sun"
  | "moon"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto";

export type Placement = {
  key: PlanetKey | "ascendant" | "midheaven";
  label: string;
  sign: string;
  signKey: ZodiacKey;
  degree: number;
  longitude: number;
  retrograde: boolean;
  house?: number;
};

export type ChartUncertainty = {
  // Signs that the planet occupies at the start and end of the local day.
  // Only planets whose sign changes are listed.
  signRange: Partial<Record<PlanetKey, [string, string]>>;
  unstablePlanets: PlanetKey[];
  moonSigns: string[];
};

export type NatalChart = {
  input: BirthInput;
  placements: Record<string, Placement>;
  ascendant: Placement;
  midheaven: Placement;
  timeKnown: boolean;
  sunSign: string;
  moonSign: string;
  chartStyle: "tropical-placidus";
  // Present only when the birth time is unknown. The chart itself is cast at
  // noon; this records what can change across the full local day.
  uncertainty?: ChartUncertainty;
};

export type AspectKey = "conjunction" | "opposition" | "trine" | "square" | "sextile";

export type Tone = "harmony" | "tension" | "intense";

export type SynastryAspect = {
  aKey: PlanetKey;
  aLabel: string;
  bKey: PlanetKey;
  bLabel: string;
  aspectKey: AspectKey;
  aspectLabel: string;
  angle: number;
  separation?: number;
  orbLimit?: number;
  orb: number;
  tone: Tone;
  strength: number;
  // 1 = present across the whole unknown-time window; 0.5 = only part of it.
  // Undefined on older orders and always 1 when both birth times are known.
  stability?: number;
};

export type DimensionKey =
  | "emotional"
  | "communication"
  | "attraction"
  | "intimacy"
  | "conflict"
  | "longTerm";

export type Scores = Record<DimensionKey | "overall", number> & { unmatched?: DimensionKey[] };

export type Dimension = {
  key: DimensionKey;
  label: string;
  score: number;
  contributions?: { aspect: SynastryAspect; points: number; weight: number; value: number }[];
  explanation: string;
  advice: string;
};

export type ReportAspect = {
  title: string;
  orb: string;
  tone: Tone;
  pattern: string;
  gift: string;
  friction: string;
  reflection?: string;
  uncertain?: boolean;
};

export type PersonSummary = {
  name: string;
  sun: string;
  moon: string;
  ascendant: string;
  venus: string;
  mars: string;
};

export type ReportData = {
  scene?: import("./scenes").Scene;
  version: 1;
  people: { a: PersonSummary; b: PersonSummary };
  scores: Scores;
  theme: { title: string; summary: string };
  opening?: { question: string; questionBasis?: string; words: string };
  dimensions: Dimension[];
  aspects: ReportAspect[];
  actions: string[];
  share: { headline: string; summary: string; score: number };
  generatedAt: string;
  interpretationMode: "template" | "llm";
  timeKnown: { a: boolean; b: boolean };
  engine: string;
};

export type OrderStatus =
  | "preview"
  | "pending"
  | "paid"
  | "generating"
  | "ready"
  | "failed"
  | "refunded"
  | "disputed";

export type PaymentMode = "demo" | "waffo";

export type PreviewData = {
  theme: string;
  strength: string;
  watch: string;
  teaser: string;
};

export type Consent = {
  at: string;
  version: string;
  thirdParty: boolean;
  immediateDelivery: boolean;
};

export type Order = {
  scene?: import("./scenes").Scene;
  topic?: import("./topics").Topic;
  id: string;
  accessToken: string;
  status: OrderStatus;
  paymentMode: PaymentMode;
  email?: string;
  birthPermission?: { at: string; version: string };
  consent?: Consent;
  personA: BirthInput;
  personB: BirthInput;
  preview: PreviewData;
  chartA: NatalChart;
  chartB: NatalChart;
  scores: Scores;
  topAspects: SynastryAspect[];
  report?: ReportData;
  error?: string;
  createdAt: string;
  updatedAt: string;
};
