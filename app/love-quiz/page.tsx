import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { LoveQuiz } from "@/components/LoveQuiz";
import { Collection } from "@/components/Collection";
import { Track } from "@/components/Track";

export const metadata = {
  title: "Love personality quiz",
  description: "Nine everyday decisions reveal one of eight love portraits. Discover the way you show care and save your own illustrated card.",
};

export default function QuizPage() {
  return <>
    <SiteHeader />
    <Track event="quiz_view" />
    <main>
      <section className="night observatory rose-sky"><LoveQuiz /></section>
      <Collection current="quiz" />
    </main>
    <SiteFooter />
  </>;
}
