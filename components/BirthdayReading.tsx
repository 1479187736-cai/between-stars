"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Dimension } from "@/lib/types";
import { ReadingSky } from "./ReadingSky";
import { isRealDate } from "@/lib/birth-date";
import { birthdayReading, solarSign } from "@/lib/birthday-reading";
import { getTopic, topics, topicKeys, type Topic } from "@/lib/topics";
import { track } from "@/lib/track";
import { ConnectionCard } from "./ConnectionCard";
import { CreateLink } from "./CreateLink";

function format(raw: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw.slice(5).replace("-", "/") + "/" + raw.slice(0, 4);
  const parts = raw.trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (parts) return [parts[1].padStart(2, "0"), parts[2].padStart(2, "0"), parts[3]].join("/");
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function iso(value: string) {
  const [month, day, year] = value.split("/");
  return `${year}-${month}-${day}`;
}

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
  const [values, setValues] = useState(["", ""]);
  const [errors, setErrors] = useState([false, false]);
  const [result, setResult] = useState(false);
  const started = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = iso(values[0]);
  const second = iso(values[1]);
  const reading = result ? birthdayReading(first, second, topic) : null;
  const current = topics[topic];
  const signs = [first, second].map(date => isRealDate(date) ? solarSign(date) : null);

  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  function choose(next: Topic) {
    if (result) saveBirthdays(next);
    track(`topic_${next}`);
    const url = new URL(location.href);
    url.searchParams.set("topic", next);
    url.hash = "reading";
    window.history.replaceState(null, "", url);
    document.getElementById("reading")?.scrollIntoView();
  }

  function saveBirthdays(selected: Topic) {
    try {
      sessionStorage.setItem("between-stars-birthdays", JSON.stringify({ dates: [first, second], topic: selected }));
    } catch {
      // The reading also works with browser storage disabled.
    }
  }

  function editBirthdays() {
    setResult(false);
    document.getElementById("reading")?.scrollIntoView();
    try {
      sessionStorage.removeItem("between-stars-birthdays");
    } catch {
      // Storage can be blocked by an in-app browser.
    }
  }

  function reveal(event: React.FormEvent) {
    event.preventDefault();
    const invalid = [first, second].map(date => !isRealDate(date));
    setErrors(invalid);
    if (invalid.includes(true)) {
      track("quick_invalid");
      document.getElementById(`birthday-${invalid.indexOf(true)}`)?.focus();
      return;
    }
    setResult(true);
    track("quick_result");
    track(`topic_${topic}`);
    saveBirthdays(topic);
  }

  return <>
    <section id="reading" className={`reading-stage ${result ? "has-reading" : ""}`}>
      <ReadingSky first={signs[0]} second={signs[1]} />
      {reading ? <div className="instant-result">
        <p className="sky-kicker"><span className="sr-only">Your Sun signs </span>{reading.a} <span aria-hidden="true">✦</span> {reading.b}</p>
        <h1 ref={heading} tabIndex={-1}>{reading.title}</h1>
        <p key={topic} className="reading-lead">{reading.lead}</p>
        <p>{reading.instincts}</p>
        <h2>{reading.secondary === "conflict" ? "Where you might miss each other" : "What draws you in"}</h2>
        <p>{reading.contrast}</p>
        <p className="solar-note">{reading.uncertain ? "A birthday falls near a sign change. Add birth cities and times to check the signs." : "Based on approximate Sun signs at noon UTC. Add birth cities for a two-chart preview."}</p>
        <CreateLink className="sky-action" topic={topic}>Compare our birth charts free <span aria-hidden="true">→</span></CreateLink>
        <div className="sky-tools">
          <ConnectionCard reading={reading} />
          <button type="button" className="sky-link" onClick={editBirthdays}>Edit birthdays</button>
        </div>
      </div> : <>
        <h1 key={topic}>{current.title}<br /><em>{current.accent}</em></h1>
        <p className="sky-subtitle">Enter two birthdays for a free astrology reading.</p>
        <form className="sky-form" onSubmit={reveal} noValidate>
          <div className="sky-dates">
            {values.map((value, i) => <label key={i}>
              <span className="date-label">
                {i ? "Their birthday" : "Your birthday"}
                <span aria-live="polite">{signs[i] && (signs[i]?.uncertain ? "≈ " : "")}{signs[i]?.name}</span>
              </span>
              <span className="date-wrap">
                <input id={`birthday-${i}`} inputMode="numeric" aria-label={i ? "Their birthday" : "Your birthday"} autoComplete="off" required value={value}
                  placeholder="MM/DD/YYYY" aria-invalid={errors[i]} aria-describedby={errors[i] ? "date-error" : undefined}
                  onChange={event => {
                    if (!started.current) { track("quick_start"); started.current = true; }
                    const updated = format(event.target.value);
                    setValues(values.map((v, j) => i === j ? updated : v));
                    setErrors(errors.map((err, j) => i === j ? false : err));
                  }} />
                <span className={i ? "moon-icon" : "sun-icon"} aria-hidden="true">{i ? "☾" : "☼"}</span>
              </span>
            </label>)}
          </div>
          {errors.some(Boolean) && <p role="alert" id="date-error">Use MM/DD/YYYY for each birthday, from 1900 through today.</p>}
          <button className="sky-action" type="submit">Reveal our connection <span aria-hidden="true">→</span></button>
        </form>
        <p className="sky-note">No sign-up or card needed <span>·</span> <Link href="/sample">See a sample</Link></p>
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
