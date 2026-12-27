import { notFound } from "next/navigation";
import { connection } from "next/server";
import { HomeReading } from "@/components/HomeReading";
import { sceneKeys, scenes } from "@/lib/scenes";

const campaigns = [...sceneKeys, "contrast"] as const;
type Props = { params: Promise<{ slug: string }> };
function campaign(slug: string) {
  return campaigns.find((key) => key === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const key = campaign((await params).slug);
  return key === "contrast"
    ? {
        title: "Chemistry vs. conflict: compare two birth charts",
        description:
          "See two standout scores from your charts for free. Two birthdays and birth cities, no sign-up.",
      }
    : { title: scenes[key].question, description: scenes[key].insight };
}
export default async function TopicPage({ params }: Props) {
  await connection();
  const key = campaign((await params).slug);
  return <HomeReading initial={key === "contrast" ? undefined : key} comparison={key === "contrast"} />;
}
