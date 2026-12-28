"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TypeBasis } from "./ReadingBasis";
import { ReadingSky } from "./ReadingSky";
import { TypeEmblem } from "./TypeEmblem";
import { signs as zodiac } from "@/lib/zodiac";
import { BirthdayForm, useBirthdays } from "./BirthdayForm";
import { birthdayReading } from "@/lib/birthday-reading";
import { getTopic, topics } from "@/lib/topics";
import { sceneKeys, sceneForTopic, scenes, type Scene } from "@/lib/scenes";
import { signType } from "@/lib/connection";
import { track } from "@/lib/track";
import { ShareCard } from "./ConnectionCard";
import { PRODUCT } from "@/lib/config";
import { CreateLink } from "./CreateLink";

const examples = [[0, 3], [1, 5], [2, 7], [6, 10]];

function SampleTypes() {
  const [index, setIndex] = useState(0);
  const [a, b] = examples[index];
  const example = signType(a, b);
  return (
    <aside className="type-preview" aria-label="Example birthday readings">
      <button type="button" aria-label="Previous example" onClick={() => setIndex((index + examples.length - 1) % examples.length)}>←</button>
      <div aria-live="polite" aria-atomic="true">
        <p>Example · {zodiac[a][0]} &amp; {zodiac[b][0]}</p>
        <Link href={`/types/${example.slug}`}>{example.name} <span aria-hidden="true">↗</span></Link>
        <p>{example.line}</p>
      </div>
      <button type="button" aria-label="Next example" onClick={() => setIndex((index + 1) % examples.length)}>→</button>
    </aside>
  );
}

export function BirthdayReading({
  initial,
  comparison = false,
  children,
}: {
  children: React.ReactNode;
  initial?: Scene;
  comparison?: boolean;
}) {
  const params = useSearchParams();
  const [picked, setPicked] = useState<Scene>();
  const linkedTopic = getTopic(params.get("topic"));
  const scene = picked ?? initial ?? sceneForTopic(linkedTopic);
  const context = scenes[scene];
  const topic = context.topic;
  const dates = useBirthdays();
  const { signs, first, second } = dates;
  const [result, setResult] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const reading = result ? birthdayReading(first, second, topic) : null;
  const profile = signs[0] && signs[1] ? signType(signs[0].index, signs[1].index) : null;
  const question = !picked && !initial && params.has("topic") ? topics[linkedTopic] : null;
  const showSceneQuestion = Boolean(initial && scene !== "curious");
  const general = !params.has("topic") && !initial && !comparison;
  useEffect(() => {
    if (result) {
      heading.current?.focus({ preventScroll: true });
      document.getElementById("reading")?.scrollIntoView({ block: "start" });
    }
  }, [result]);

  function reveal() {
    if (!profile) return;
    setResult(true);
    track("quick_result");
    track(`topic_${topic}`);
    track(`type_${profile.slug}`);
    dates.save(topic);
  }

  const picker = (
    <label className="scene-choice">
      Your situation
      <select
        value={scene}
        onChange={(event) => {
          const next = event.target.value as Scene;
          setPicked(next);
          if (result) dates.save(scenes[next].topic);
          track(`topic_${scenes[next].topic}`);
        }}
      >
        {sceneKeys.map((key) => (
          <option key={key} value={key}>
            {scenes[key].label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      {general && !result ? (
        <section id="reading" className="portrait-cover pair-cover">
          <div className="portrait-wrap">
            <div className="portrait-art pair-art" aria-hidden="true">
              <div className="star-orbit" />
              <img className="pair-sun" src="/pop-star.webp" alt="" fetchPriority="high" />
              <img className="pair-twin" src="/pop-star.webp" alt="" />
              <img className="pop-heart" src="/pop-heart.webp" alt="" />
              <img className="pop-glint" src="/pop-glint.webp" alt="" />
              <img className="pop-glint small" src="/pop-glint.webp" alt="" />
              <i /><i /><i />
            </div>
            <h1>Why do we <em>click &amp; clash?</em></h1>
            <p className="portrait-intro">Compare two birthdays for a free astrology reading on what draws you together and where you might get stuck.</p>
            <BirthdayForm dates={dates} onResult={reveal} primary />
            <p className="pair-privacy">No sign-up or birth times needed</p>
            <Link href="/myself" className="solo-link">Explore myself <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      ) : <div className="orbit-hero">
        <section id="reading" className={`reading-stage ${result ? "has-reading" : ""}`}>
          {reading && profile ? (
            <div className="instant-result">
              <TypeEmblem mark={profile.mark} />
              <p className="sky-kicker">
                Your Sun sign pairing
              </p>
              <h1 ref={heading} tabIndex={-1}>
                {profile.name}
              </h1>
              <p className="reading-lead">{profile.line}</p>
              <TypeBasis first={first} second={second} />
              <p className="pair-moment">{reading.lead}</p>
              <CreateLink className="sky-action" scene={scene} topic={topic} fromBirthdays>
                {context.cta} <span aria-hidden="true">→</span>
              </CreateLink>
              <p className="sky-note">Two free scores · Add birth cities, no times needed</p>
              <div className="sky-tools">
                <ShareCard
                  kind="quick"
                  mark={profile.mark}
                  title={profile.name}
                  subtitle={`${reading.a} & ${reading.b}`}
                  message={profile.line}
                />
                <button
                  type="button"
                  className="sky-link"
                  onClick={() => {
                    dates.forget();
                    setResult(false);
                    requestAnimationFrame(() => {
                      document.getElementById("reading")?.scrollIntoView();
                      document.getElementById("birthday-0")?.focus({ preventScroll: true });
                    });
                  }}
                >
                  Edit birthdays
                </button>
              </div>
              <article className="quick-note">
                {picker}
                <h2>{context.question}</h2>
                <p className="scene-source">Your situation guides the advice. Your Sun signs set the type.</p>
                <p>{scene === "curious" ? reading.instincts : context.insight}</p>
                <h3>{scene === "ex" ? "A moment for yourself" : "Something to try"}</h3>
                <p>{scene === "curious" ? reading.practice : context.prompt}</p>
                <Link href={`/types/${profile.slug}`}>More about {profile.name} ↗</Link>
              </article>
              {scene !== "ex" && <Link className="sky-link mb-4 inline-block" href="/this-week">
                Answer this week’s question together →
              </Link>}

            </div>
          ) : (
            <>
              <div className="test-intro specific">
                <p className="test-label"><span aria-hidden="true">✦</span> Free compatibility test</p>
                <h1>
                  {question ? (
                    <>{question.title} <em>{question.accent}</em></>
                  ) : showSceneQuestion ? (
                    context.question
                  ) : comparison ? (
                    <>Where do you click <em>and where do you clash?</em></>
                  ) : (
                    <>What’s your <em>relationship type?</em></>
                  )}
                </h1>
                <p className="sky-subtitle">
                  {comparison
                    ? "Start with two birthdays. Add birth cities to see two chart scores for free."
                    : question
                      ? `Enter two birthdays. ${question.hint}`
                      : "Enter two birthdays to see where your Sun signs click and where you might clash."}
                </p>
              </div>
              <div className="test-fields">
                <BirthdayForm dates={dates} onResult={reveal}>
                  {picker}
                </BirthdayForm>
                <p className="sky-note">
                  No sign-up or birth times <span>·</span>{" "}
                  <Link href="/compatibility">Only know your signs?</Link>
                </p>
                {comparison && (
                  <CreateLink className="sky-link inline-block mt-3" scene={scene} topic={topic}>
                    Have both birth cities? Go straight to the scores →
                  </CreateLink>
                )}
              </div>
              <div className="reading-example">
                <ReadingSky first={signs[0]} second={signs[1]} />
                <SampleTypes />
              </div>
            </>
          )}
        </section>
      </div>}
      {children}
      <section className="how-reading">
        <div>
          <h2>What’s free?</h2>
          <p>
            Two birthdays give you a Sun sign story. Add birth cities so we can find the local time zones, calculate planet positions and explain two chart scores for free. Birth times are optional.
          </p>
          <p>
            The full reading covers six themes, three chart angles and a conversation starter or journal prompt for your situation. Includes a four-page PDF · {PRODUCT.priceLabel} once.
          </p>
          <CreateLink className="sky-action" scene={scene} fromBirthdays={result}>
            Get a free chart preview →
          </CreateLink>
          <p><Link className="underline underline-offset-4" href="/compatibility">Only know your signs?</Link></p>
        </div>
      </section>
    </>
  );
}
