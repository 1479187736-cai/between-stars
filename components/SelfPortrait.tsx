"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { birthdayISO, displayBirthday, isRealDate, usesDayFirst } from "@/lib/birth-date";
import { personalReading } from "@/lib/portrait";
import { track } from "@/lib/track";
import { saveBirthdays } from "./BirthdayForm";
import { PortraitArt } from "./PortraitArt";
import { ShareCard } from "./ConnectionCard";

const savedKey = "between-stars-portrait";
const exampleDate = "1994-06-12";
const reactions = [
  {
    label: "I go quiet",
    pattern: "You may need a little space before you know what to say. Other people can’t always tell a pause from an ending.",
    try: "Send a return time. “I’m still thinking. Can we pick this up tomorrow morning?”",
  },
  {
    label: "I try to fix it",
    pattern: "Having a job to do can make uncertainty easier to bear. Notice when you volunteer for a job that belongs to someone else.",
    try: "Before offering a solution, ask “Do you want ideas, or would it help to talk it through?”",
  },
  {
    label: "I replay every detail",
    pattern: "Replaying the conversation can feel like a way to get more information. The missing piece may be something only the other person knows.",
    try: "Write down what was actually said. Put your guesses on a second line. Pick one question that could clear up the difference.",
  },
  {
    label: "I make a joke",
    pattern: "Humor can give everyone a second to breathe. If the room moves on too fast, you can end up carrying the serious part alone.",
    try: "Follow the laugh with “I’m joking because this is hard to say. Can we stay with it a little longer?”",
  },
];

const prompts = [
  "What did you agree to this week that you wish you’d had time to think about?",
  "Who made it easy to be honest this week? What did they do?",
  "Which small win would you celebrate if it belonged to your best friend?",
  "When did you feel most like yourself this week? What could you repeat?",
  "What did you need this week that you hoped someone would guess?",
  "Where did you spend energy this week that you’d like to keep for yourself?",
  "What would you try next week if you could be a beginner in private?",
  "Which part of an ordinary day would you miss most if your routine changed?",
];

function weeklyPrompt() {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const week = Math.floor((today - Date.UTC(2020, 0, 6)) / (7 * 86400000));
  return prompts[week % prompts.length];
}

function Reading({ reading, example, date, edit, remember, saved, storageError }: {
  date: string;
  reading: ReturnType<typeof personalReading>;
  example: boolean;
  edit: () => void;
  remember: () => void;
  saved: boolean;
  storageError: boolean;
}) {
  const [chapter, setChapter] = useState(2);
  const [response, setResponse] = useState<number>();
  const [prompt] = useState(weeklyPrompt);
  const { core, sun, moon, chapters, venusSign, uncertainVenus } = reading;
  const focus = chapters[chapter];
  const answer = response === undefined ? null : reactions[response];
  return <>
    <section className="portrait-cover revealed">
      <div className="portrait-wrap">
        <PortraitArt hue={reading.hue} />
        <p className="portrait-kicker">{example ? "Example portrait" : "Your star portrait"} · {sun.name} Sun</p>
        <h1 tabIndex={-1}>{core.title}</h1>
        <p className="portrait-intro">{core.line}</p>
        <p className="sky-details">{moon.phase} · {Math.round(moon.fraction * 100)}% lit<br />Venus in {venusSign}</p>
        <div className="portrait-actions">
          {example ? <button className="portrait-primary" onClick={edit}>Find my portrait <span>→</span></button> : <>
            <ShareCard kind="portrait" hue={reading.hue} title={core.title} subtitle={sun.name + " Sun · " + moon.phase} message={core.line} />
            <button onClick={edit}>Edit birthday</button>
          </>}
        </div>
        <details className="basis portrait-basis">
          <summary>How did we get this portrait?</summary>
          <p>Your {sun.name} Sun selects the title and hidden side. The Moon’s phase angle ({moon.angle.toFixed(1)}°) gives {moon.phase.toLowerCase()}, which selects the emotional needs prompt. Venus in {venusSign} sets the Love Style section below.</p>
          <p>We estimate the sky from your date, then use a written guide to suggest patterns. Your choices below are a separate way to check what fits.</p>
        </details>
        <p className="portrait-estimate">Estimated at noon UTC. {sun.uncertain || uncertainVenus ? "Near a sign change, your " + [sun.uncertain && "Sun", uncertainVenus && "Venus"].filter(Boolean).join(" and ") + " sign may differ." : "Your exact birth time can shift the phase."}</p>
      </div>
    </section>
    <div className="portrait-body">
      <div className="portrait-tabs" role="group" aria-label="Explore your portrait">
        {chapters.map(({ name }, i) => <button key={name} aria-pressed={chapter === i} onClick={() => {
          setChapter(i);
          if (!example) track("portrait_explore");
        }}>{name}</button>)}
      </div>
      <article aria-live="polite" className="portrait-chapter">
        <p className="portrait-kicker">{focus.source}</p>
        <h2>{focus.title}</h2>
        <p>{focus.text}</p>
        {chapter === 0 && <p className="portrait-practice"><strong>Try this today</strong>{core.practice}</p>}
        {chapter === 2 && <Link className="portrait-more" href="/love-quiz">Check your style with nine real-life choices →</Link>}
      </article>
      {example ? <button className="portrait-primary" onClick={edit}>Try my own birthday →</button> : <>
        <section className="portrait-check">
          <p className="portrait-kicker">Your own experience</p>
          <h2>When things get tense, what do you do first?</h2>
          <div role="group" aria-label="Your first reaction">{reactions.map(({label}, i) => <button key={label} aria-pressed={response === i} onClick={() => {
            setResponse(i);
            track("portrait_explore");
          }}>{label}</button>)}</div>
          <div aria-live="polite">{answer && <><p><strong>Based on “{answer.label}”</strong></p><p>{answer.pattern}</p><p className="portrait-practice"><strong>Next time</strong>{answer.try}</p></>}</div>
        </section>
        <Link className="portrait-more" href="/" onNavigate={() => saveBirthdays(date, "")}>Thinking of someone? Compare two birthdays →</Link>
        <section className="portrait-week">
          <p className="portrait-kicker">A question for this week</p>
          <h2>{prompt}</h2>
          <p>A new prompt every Monday. {saved ? "Your birthday is saved in this browser." : "Save your birthday in this browser to reopen your portrait here."}</p>
          <button className="portrait-more" onClick={remember}>{saved ? "Remove saved birthday" : "Remember my birthday"}</button>
          {storageError && <p role="alert">Your browser blocked storage. You can still save the card above.</p>}
        </section>
      </>}
    </div>
  </>;
}

export function SelfPortrait() {
  const [dayFirst, setDayFirst] = useState(false);
  const [value, setValue] = useState("");
  const [savedDate, setSavedDate] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [result, setResult] = useState<{ reading: ReturnType<typeof personalReading>; example: boolean }>();
  const started = useRef(false);
  const section = useRef<HTMLDivElement>(null);
  const date = birthdayISO(value, dayFirst);
  const format = dayFirst ? "DD/MM/YYYY" : "MM/DD/YYYY";
  useEffect(() => {
    const local = usesDayFirst(navigator.language);
    setDayFirst(local);
    try {
      const saved = localStorage.getItem(savedKey);
      if (saved && isRealDate(saved)) {
        setSavedDate(saved);
        setValue(displayBirthday(saved, local));
      }
    } catch { /* A private browser can still show a reading. */ }
  }, []);
  function saveBirthday(nextDate: string) {
    try {
      if (!nextDate) {
        localStorage.removeItem(savedKey);
        setSavedDate("");
      } else {
        localStorage.setItem(savedKey, nextDate);
        setSavedDate(nextDate);
      }
      setStorageError(false);
    } catch { setStorageError(true); }
  }
  function focus(selector: string) {
    requestAnimationFrame(() => {
      section.current?.scrollIntoView({ block: "start", behavior: "instant" });
      section.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    });
  }
  function updateBirthday(input: string) {
    start();
    setValue(displayBirthday(input, dayFirst));
    setInvalid(false);
  }
  function start() {
    if (!started.current) track("portrait_start");
    started.current = true;
  }
  function reveal(example: boolean) {
    if (!example && !isRealDate(date)) {
      setInvalid(true);
      section.current?.querySelector("input")?.focus();
      return;
    }
    if (!example) start();
    setInvalid(false);
    setResult({ reading: personalReading(example ? exampleDate : date), example });
    track(example ? "portrait_example" : "portrait_result");
    focus("h1");
  }
  return <div id="reading" ref={section}>
    {result ? <Reading {...result} date={date} saved={savedDate === date} storageError={storageError} remember={() => saveBirthday(savedDate === date ? "" : date)} edit={() => {
      setResult(undefined);
      focus("input");
    }} /> : <section className="portrait-cover">
      <div className="portrait-wrap">
        <PortraitArt />
        <h1>How do you <em>show love?</em></h1>
        <p className="portrait-intro">Start with your birthday. Explore how you show affection, what helps you feel close and what you tend to keep to yourself.</p>
        <form noValidate onSubmit={e => { e.preventDefault(); reveal(false); }}>
          <label htmlFor="my-birthday">Your birthday</label>
          <div className="portrait-fields">
            <div className="birthday-input">
              <input id="my-birthday" placeholder={format} inputMode="numeric" autoComplete="off" enterKeyHint="go" required
                value={value} onChange={e => updateBirthday(e.target.value)}
                aria-invalid={invalid} aria-describedby={invalid ? "portrait-error" : "portrait-privacy"} />
              <label className="birthday-picker">
                <span aria-hidden="true" />
                <input type="date" aria-label="Choose birthday from calendar" min="1900-01-01"
                  value={isRealDate(date) ? date : ""} onChange={e => updateBirthday(e.target.value)}
                  onClick={e => e.currentTarget.showPicker?.()} />
              </label>
            </div>
            <button className="portrait-primary" type="submit">{savedDate && savedDate === date ? "Open my portrait" : "Get my portrait"} <span aria-hidden="true">→</span></button>
          </div>
          {invalid && <p id="portrait-error" role="alert">Enter a real date from 1900 through today in {format} format.</p>}
        </form>
        <p id="portrait-privacy">No sign-up. Your birthday stays on this device.</p>
        <div className="portrait-links">
          <button onClick={() => reveal(true)}>See an example <span aria-hidden="true">↗</span></button>
          {savedDate && <button onClick={() => {
            if (date === savedDate) setValue("");
            saveBirthday("");
          }}>Forget birthday</button>}
        </div>
        {storageError && <p role="alert">Your browser blocked storage. Check your browser settings to remove saved data.</p>}
      </div>
    </section>}
  </div>;
}
