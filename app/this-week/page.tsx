import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WeeklyQuestion } from "@/components/WeeklyQuestion";

export const metadata = {
  title: "A weekly question for two",
  description: "Pick an answer, send a link and compare your choices. A new conversation starter every Monday.",
};

export default function ThisWeek() {
  return (
    <>
      <SiteHeader />
      <main className="chart-page px-5 py-12 md:py-24">
        <WeeklyQuestion />
      </main>
      <SiteFooter />
    </>
  );
}
