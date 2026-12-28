import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { journal } from "@/lib/journal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return journal.map(({ slug }) => ({ slug }));
}

async function getArticle(params: Props["params"]) {
  const { slug } = await params;
  return journal.find(article => article.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { title, description, slug } = await getArticle(params);
  return { title, description, alternates: { canonical: `/journal/${slug}` } };
}

export default async function Article({ params }: Props) {
  const article = await getArticle(params);
  return <>
    <SiteHeader />
    <main className="self-home journal-page">
      <article>
        <Link className="eyebrow" href="/#journal">← The Journal</Link>
        <h1>{article.title}</h1>
        <p className="journal-intro">{article.intro}</p>
        {article.sections.map(([heading, copy]) => <section key={heading}>
          <h2>{heading}</h2>
          <p>{copy}</p>
        </section>)}
        <aside>
          <p className="eyebrow">A question to keep</p>
          <p>{article.prompt}</p>
        </aside>
        <Link className="sky-action" href={article.href}>{article.next} →</Link>
        <Link className="journal-pair" href={`/questions/${article.pair}`}>{article.pairLabel} →</Link>
      </article>
    </main>
    <SiteFooter />
  </>;
}
