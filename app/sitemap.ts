import type { MetadataRoute } from "next";
import { journal } from "@/lib/journal";
import { typeList } from "@/lib/connection";
import { sceneKeys } from "@/lib/scenes";
import { zodiacPairs } from "@/lib/zodiac";
import { appUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  return [
    ...journal.map(({ slug }) => ({ url: `${base}/journal/${slug}`, priority: 0.7 })),
    { url: `${base}/this-week`, changeFrequency: "weekly", priority: 0.7 },
    { url: base, changeFrequency: "monthly", priority: 1 },
    ...["/myself", "/types", ...typeList.map(type => `/types/${type.slug}`), ...[...sceneKeys, "contrast"].map(key => `/questions/${key}`),
      "/compatibility", "/moon-match", "/love-quiz", ...zodiacPairs.map(pair => "/compatibility/" + pair.slug)]
      .map(path => ({ url: base + path, priority: 0.8 })),
    { url: `${base}/sample`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/create`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
