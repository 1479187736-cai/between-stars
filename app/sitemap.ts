import type { MetadataRoute } from "next";
import { zodiacPairs } from "@/lib/zodiac";
import { appUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    ...["/compatibility", "/moon-match", "/love-quiz", ...zodiacPairs.map(pair => "/compatibility/" + pair.slug)]
      .map(path => ({ url: base + path, priority: 0.8 })),
    { url: `${base}/sample`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/create`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
