"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Dimension } from "@/lib/types";
import { ReadingSky } from "./ReadingSky";
import { BirthdayForm, useBirthdays } from "./BirthdayForm";
import { birthdayReading } from "@/lib/birthday-reading";
import { getTopic, topics, topicKeys, type Topic } from "@/lib/topics";
import { track } from "@/lib/track";
import { ConnectionCard } from "./ConnectionCard";
import { CreateLink } from "./CreateLink";

function useReadingTopic() {
  return getTopic(useSearchParams().get("topic"));
}

export function SampleFocus({ dimensions }: { dimensions: Dimension[] }) {
  const topic = useReadingTopic();
  return <SampleDimensions key={topic} dimensions={dimensions} initial={topics[topic].dimension} />;
}

function SampleDimensions({ dimensions, initial }: { dimensions: Dimension[]; initial: Dimension["key"] }) {
  const [selected, setSelected] = useState(initial);
  const focus = dimensions.find(item => item.key === selected);
  return (
    <>
      <div className="sample-bars" role="group" aria-label="Explore each part of the reading">
        {dimensions.map(item => (
          <button key={item.key} type="button" onClick={() => setSelected(item.key)}
            aria-pressed={selected === item.key} aria-controls="sample-insight">
            <span>{item.label}</span>
            <span className="score-track"><i style={{ width: item.score + "%" }} /></span>
            <strong>{item.score}</strong>
          </button>
        ))}
      </div>
      <div id="sample-insight" aria-live="polite" aria-atomic="true">
        {focus && <div key={focus.key}>
          <h3 className="font-serif text-3xl text-wine">{focus.label}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{focus.explanation}</p>
        </div>}
      </div>
    </>
  );
}

export function BirthdayReading() {
  const topic = useReadingTopic();
  const dates = useBirthdays();
  const { signs, first, second } = dates;
  const [result, setResult] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const reading = result ? birthdayReading(first, second, topic) : null;
  const current = topics[topic];

  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  function choose(next: Topic) {
    if (result) dates.save(next);
    track(`topic_${next}`);
    const url = new URL(location.href);
    url.searchParams.set("topic", next);
    url.hash = "reading";
    window.history.replaceState(null, "", url);
    document.getElementById("reading")?.scrollIntoView();
  }

  function editBirthdays() {
    dates.forget();
    setResult(false);
    document.getElementById("reading")?.scrollIntoView();
  }

  function reveal() {
    setResult(true);
    track("quick_result");
    track(`topic_${topic}`);
    dates.save(topic);
  }

  return <>
    <section id="reading" className={`reading-stage ${result ? "has-reading" : ""}`}>
      <ReadingSky first={signs[0]} second={signs[1]} />
      {reading ? <div className="instant-result">
        <p className="sky-kicker"><span className="sr-only">Your Sun signs </span>{reading.a} <span aria-hidden="true">✦</span> {reading.b}</p>
        <h1 ref={heading} tabIndex={-1}>{reading.title}</h1>
        <p key={topic} className="reading-lead">{reading.lead}</p>
        <p>{reading.instincts}</p>
        {topic === "memories" ? <>
          <h2>Something to keep for yourself</h2>
          <p>Finish this sentence in a note to yourself. “When we were together, I loved how I could…” Choose one small way to do that again this week, alone or with a friend.</p>
        </> : <>
          <h2>{topic === "conflict" ? "What draws you back together" : "Where you might miss each other"}</h2>
          <p>{reading.contrast}</p>
          <h2>{topic === "conflict" ? "A way to break the pattern" : "Something to try"}</h2>
          <p>{reading.practice}</p>
        </>}
        <p className="solar-note">{reading.uncertain ? "A birthday falls near a sign change. Add birth cities and times to check the signs." : "Based on approximate Sun signs at noon UTC. Add birth cities for a two-chart preview."}</p>
        <CreateLink className="sky-action" topic={topic} fromBirthdays>Compare our birth charts free <span aria-hidden="true">→</span></CreateLink>
        <div className="sky-tools">
          <ConnectionCard reading={reading} />
          <button type="button" className="sky-link" onClick={editBirthdays}>Edit birthdays</button>
        </div>
      </div> : <>
        <p className="engraved">Free birthday reading</p>
        <h1 key={topic}>{current.title}<br /><em>{current.accent}</em></h1>
        <p className="sky-subtitle">Enter two birthdays for a free astrology reading. {current.hint}</p>
        <BirthdayForm dates={dates} onResult={reveal} />
        <p className="sky-note">No birth time or sign-up needed <span>·</span> <Link href="/compatibility">Only know your signs?</Link></p>
      </>}
    </section>
    <section className="sky-topics" id="questions">
      <h2>What’s on your mind?</h2>
      <div>
        {topicKeys.map(key => (
          <button key={key} type="button" aria-pressed={topic === key} onClick={() => choose(key)}>
            {topics[key].label}
          </button>
        ))}
      </div>
    </section>
  </>;
}
