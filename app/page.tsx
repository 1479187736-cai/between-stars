import { HomeReading } from "@/components/HomeReading";
import { redirect } from "next/navigation";
import { topicKeys } from "@/lib/topics";

export default async function HomePage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Old campaign links advertised a two-person reading. Keep their attribution intact.
  const params = await searchParams;
  const topic = Array.isArray(params.topic) ? params.topic[0] : params.topic;
  if (topicKeys.some(key => key === topic)) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value) for (const part of [value].flat()) query.append(name, part);
    }
    redirect("/relationships?" + query);
  }
  return <HomeReading />;
}
