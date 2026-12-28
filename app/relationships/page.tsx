import { connection } from "next/server";
import { HomeReading } from "@/components/HomeReading";

export const metadata = {
  alternates: { canonical: "/" },
  title: "Free relationship type test by birthday",
  description: "Discover your relationship type with two birthdays. Share a free Sun sign card or add birth cities to see where you click and clash.",
};

export default async function RelationshipPage() {
  await connection();
  return <HomeReading />;
}
