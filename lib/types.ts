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

export type NatalChart = {
  input: BirthInput;
  placements: Record<string, Placement>;
  ascendant: Placement;
  midheaven: Placement;
  timeKnown: boolean;
  sunSign: string;
  moonSign: string;
  chartStyle: "tropical-placidus";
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
  orb: number;
  tone: Tone;
  strength: number;
};

export type DimensionKey =
  | "emotional"
  | "communication"
  | "attraction"
  | "intimacy"
  | "conflict"
  | "longTerm";

export type Scores = Record<DimensionKey | "overall", number>;

export type Dimension = {
  key: DimensionKey;
  label: string;
  score: number;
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
  version: 1;
  people: { a: PersonSummary; b: PersonSummary };
  scores: Scores;
  theme: { title: string; summary: string };
  dimensions: Dimension[];
  aspects: ReportAspect[];
  actions: string[];
  share: { headline: string; summary: string; score: number };
  generatedAt: string;
  interpretationMode: "template" | "llm";
  timeKnown: { a: boolean; b: boolean };
  engine: string;
};

export type OrderStatus = "preview" | "pending" | "paid" | "generating" | "ready" | "failed";

export type PaymentMode = "demo" | "lemon_squeezy";

export type PreviewData = {
  theme: string;
  strength: string;
  watch: string;
  teaser: string;
};

export type Order = {
  id: string;
  accessToken: string;
  status: OrderStatus;
  paymentMode: PaymentMode;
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
