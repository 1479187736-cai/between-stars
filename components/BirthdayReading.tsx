"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TypeBasis } from "./ReadingBasis";
import { ReportSampler } from "./ReportSampler";
import { ReadingSky } from "./ReadingSky";
import { TypeEmblem } from "./TypeEmblem";
import { signs as zodiac } from "@/lib/zodiac";
import { BirthdayForm, useBirthdays } from "./BirthdayForm";
import { birthdayReading } from "@/lib/birthday-reading";
import { topics, topicKeys } from "@/lib/topics";
import { sceneKeys, sceneForTopic, scenes, type Scene } from "@/lib/scenes";
import { signType } from "@/lib/connection";
import { track } from "@/lib/track";
import { ShareCard } from "./ConnectionCard";
import { PRODUCT } from "@/lib/config";
import { CreateLink } from "./CreateLink";

const sceneHeadlines: Record<Scene, [string, string]> = {
  curious: ["Why do we", "click & clash?"],
  crush: ["How do I make", "the first move?"],
  complicated: ["Are we on", "the same page?"],
  together: ["What keeps", "us close?"],
  ex: ["Why is it hard", "to let go?"],
  again: ["Why do we", "keep going back?"],
};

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
  discover,
}: {
  discover: React.ReactNode;
  children: React.ReactNode;
  initial?: Scene;
  comparison?: boolean;
}) {
  const params = useSearchParams();
  const [picked, setPicked] = useState<Scene>();
  const requestedTopic = params.get("topic");
  const linkedTopic = topicKeys.find((key) => key === requestedTopic);
  const scene = picked ?? initial ?? sceneForTopic(linkedTopic);
  const context = scenes[scene];
  const topic = context.topic;
  const dates = useBirthdays();
  const { signs, first, second } = dates;
  const [result, setResult] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const reading = result ? birthdayReading(first, second, topic) : null;
  const profile = signs[0] && signs[1] ? signType(signs[0].index, signs[1].index) : null;
  const showDiscover = !initial && !comparison && !linkedTopic;
  const targeted = !showDiscover || Boolean(picked);
  const campaign = linkedTopic && !initial && !comparison && !picked ? topics[linkedTopic] : null;
  const [title, accent] = campaign ? [campaign.title, campaign.accent] : sceneHeadlines[scene];
  let intro = "Compare two birthdays for a free astrology reading on what draws you together and where you might get stuck.";
  if (campaign) {
    intro = `Compare two birthdays for free. ${campaign.hint}`;
  } else if (comparison && !picked) {
    intro = "Start with two birthdays. Add birth cities to see two chart scores for free.";
  } else if (scene === "complicated") {
    intro = "Compare your Sun signs for free and get a question to help you talk about where you stand.";
  } else if (scene !== "curious") {
    intro = `Enter two birthdays for a free Sun sign reading. ${topics[topic].hint}`;
  }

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
      {!reading || !profile ? (
        <section id="reading" className="portrait-cover pair-cover">
          <div className="portrait-wrap">
            <ReadingSky first={signs[0]} second={signs[1]} />
            <h1 className={targeted ? "scene-headline" : undefined}>{title} <em>{accent}</em></h1>
            <p className="portrait-intro">{intro}</p>
            <BirthdayForm dates={dates} onResult={reveal}>
              {targeted && picker}
            </BirthdayForm>
            <p className="pair-privacy">No sign-up or birth times needed</p>
            <Link href="/myself" className="solo-link">Explore myself <span aria-hidden="true">↗</span></Link>
            {comparison && (
              <CreateLink className="solo-link" scene={scene} topic={topic}>
                Have both birth cities? Go straight to the scores →
              </CreateLink>
            )}
          </div>
        </section>
      ) : (
        <div className="orbit-hero">
          <section id="reading" className="reading-stage has-reading">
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
          </section>
        </div>
      )}
      {targeted && !result && <SampleTypes />}
      {children}
      {showDiscover && !result && discover}
      <section className="full-reading" id="full-reading">
        <div>
          <p className="eyebrow">The full reading · {PRODUCT.priceLabel} USD once</p>
          <h2>Inside your report</h2>
          <p>Explore six themes in your private online reading and four-page PDF. See how three chart angles play out in everyday moments and get three things to try.</p>
          <p>{scene === "ex" ? "Your reading includes a private writing prompt. The sample shows a different situation." : "Your situation shapes the conversation starter. Each score comes from the angles between your charts."}</p>
          <CreateLink className="sky-action" scene={scene} topic={topic} fromBirthdays={result}>
            Get a free chart preview →
          </CreateLink>
          <small>Add both birth cities for two free scores. Birth times are optional.</small>
          <Link className="sign-link" href="/compatibility">Only know your signs?</Link>
        </div>
        <ReportSampler />
      </section>
      {showDiscover && result && discover}
    </>
  );
}
