"use client";

import { useRef } from "react";
import Link from "next/link";
import { CreateLink } from "./CreateLink";

export function SiteMenu({ home }: { home: boolean }) {
  const base = home ? "" : "/";
  const menu = useRef<HTMLDetailsElement>(null);
  return <details className="site-menu" ref={menu}
    onToggle={event => {
      if (!event.currentTarget.open) event.currentTarget.querySelector("details")?.removeAttribute("open");
    }}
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
    <nav aria-label="Main" onClick={event => {
      if (menu.current && event.target instanceof Element && event.target.closest("a")) menu.current.open = false;
    }}>
      <Link href={`${base}#reading`}>Explore us</Link>
      <Link href={`${base}#how-it-works`}>How it works</Link>
      <Link href={`${base}#full-reading`}>Inside the report</Link>
      <CreateLink>Compare birth charts</CreateLink>
      <Link href={`${base}#faq`}>FAQ</Link>
      <Link href="/myself">Explore myself</Link>
      <details>
        <summary>More to explore</summary>
        <Link href="/this-week">Question for two</Link>
        <Link href="/#journal">The Journal</Link>
        <Link href="/#oracle">Daily oracle</Link>
        <Link href="/love-quiz">Love quiz</Link>
        <Link href="/types">Relationship types</Link>
        <Link href="/compatibility">Zodiac matches</Link>
        <Link href="/moon-match">Moon phases</Link>
      </details>
    </nav>
  </details>;
}
