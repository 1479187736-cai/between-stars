"use client";

import { useRef } from "react";
import Link from "next/link";
import { CreateLink } from "./CreateLink";

export function SiteMenu({ home }: { home: boolean }) {
  const base = home ? "" : "/";
  const menu = useRef<HTMLDetailsElement>(null);
  return <details className="site-menu" ref={menu}
    onKeyDown={event => {
      if (event.key === "Escape" && menu.current) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
    <summary aria-label="Menu"><span /><span /></summary>
    <nav onClick={() => { if (menu.current) menu.current.open = false; }}>
      <Link href="/myself">My star portrait</Link>
      <Link href="/love-quiz">Love quiz</Link>
      <Link href="/relationships">Relationship test</Link>
      <Link href="/#journal">The Journal</Link>
      <Link href="/this-week">Question for two</Link>
      <Link href="/#oracle">Daily oracle</Link>
      <Link href="/types">Relationship types</Link>
      <Link href="/compatibility">Zodiac matches</Link>
      <Link href="/moon-match">Moon phases</Link>
      <Link href={`${base}#how-it-works`}>How it works</Link>
      <Link href="/sample">Sample report</Link>
      <Link href={`${base}#faq`}>FAQ</Link>
      <CreateLink>Compare birth charts</CreateLink>
    </nav>
  </details>;
}
