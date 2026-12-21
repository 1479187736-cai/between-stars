import Link from "next/link";

const tools = [
  { href: "/moon-match", art: "moon", title: "Moon phase match", copy: "See the two moons that lit your birthdays." },
  { href: "/love-quiz", art: "quiz", title: "Love personality", copy: "Discover your way of loving in nine questions." },
  { href: "/compatibility", art: "signs", title: "Zodiac compatibility", copy: "Pick two signs and read your story together." },
];

export function Collection({ current }: { current?: string }) {
  return <section className="collection" id="discover">
    <h2>{current ? <>Keep <em>exploring</em></> : <>More ways to <em>explore</em></>}</h2>
    <div className="plates">
      {tools.filter(tool => tool.art !== current).map(tool => (
        <Link href={tool.href} key={tool.art} className={"plate " + tool.art}>
          <div className="print" aria-hidden="true"><i style={{ backgroundImage: "url(/" + tool.art + ".webp)" }} /></div>
          <div className="caption"><h3>{tool.title} <span aria-hidden="true">↗</span></h3><p>{tool.copy}</p></div>
        </Link>
      ))}
    </div>
  </section>;
}
