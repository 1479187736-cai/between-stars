import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { TypeIndex } from "@/components/TypeIndex";
export const metadata = {
  title: "12 relationship types — from Magnetic Chaos to Safe Haven",
  description:
    "Explore 12 astrology-inspired relationship patterns, from the first spark to everyday rhythms. Find your type with two birthdays.",
};
export default function TypesPage() {
  return (
    <>
      <SiteHeader />
      <main className="atlas">
        <p className="eyebrow text-wine">Between Stars · The field guide</p>
        <h1>12 relationship types</h1>
        <p>
          Each type describes a pattern to look for, not a verdict about your future. Two birthdays give you a
          Sun sign impression. Adding birth cities keeps your type and lets you explore six themes in both charts.
        </p>
        <Link className="sky-action" href="/relationships#reading">
          Find your type for free →
        </Link>
        <TypeIndex />
      </main>
      <SiteFooter />
    </>
  );
}
