"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { CopyLinkButton } from "./CopyLinkButton";

// Invitations use stable indices. Append new questions so older links always reveal the same choice.
type Question = [prompt: string, first: string, second: string, followUp: string, firstLine: string, secondLine: string];
const questions: Question[] = [
  [
    "A tough day ends. What would feel like love?", "Let me talk it out", "Sit quietly with me", "What’s one sign you’re ready to talk?",
    "Can I vent for five minutes? I just need you to listen.",
    "Can we sit together for a bit? I'll tell you about it when I'm ready.",
  ],
  [
    "We have a free evening. Who picks the plan?", "Surprise me", "Let’s choose together", "What’s one thing you’d love to try together for the first time?",
    "Pick a place for us tonight. I love seeing what you come up with.",
    "You pick dinner and I'll find something fun for after?",
  ],
  [
    "Which message would you save?", "This made me think of you", "I’m proud of you", "What’s the last little thing that reminded you of each other?",
    "I love those random photos you send when something reminds you of me.",
    "When you notice how hard I've been trying, it makes me feel seen.",
  ],
  [
    "We disagree. What helps first?", "A little space", "A few reassuring words", "How could you ask for a pause and still signal you care?",
    "Can we take ten minutes and come back to this? I want to hear you properly.",
    "Can we remind each other we're still a team before we talk it through?",
  ],
  [
    "What would you keep from a great date?", "A photo of us", "A joke only we get", "If you could replay ten seconds of a day together, which ten?",
    "Can we take a photo together? I want to remember today.",
    "I just remembered our joke and started laughing in public again.",
  ],
  [
    "What makes you feel remembered?", "A tiny detail brought up later", "A plan made just for me", "What small detail about you would be lovely to have someone remember?",
    "You remembered that tiny thing I told you weeks ago. That made my day.",
    "I could tell you planned that with me in mind. I loved it.",
  ],
  [
    "What sounds like the better Sunday?", "A new corner of town", "Our favorite familiar place", "Where could you go that offers a little of both?",
    "Want to pick a neighborhood we've never been to and go for a walk?",
    "Can we go back to our usual spot on Sunday? I miss that little routine.",
  ],
  [
    "What’s your kind of goodnight?", "A sleepy phone call", "A message to wake up to", "What time of day do you most like hearing from each other?",
    "I'd love to hear your voice before I fall asleep. Free for a quick call?",
    "Waking up to a little message from you always makes my morning.",
  ],
  [
    "How do you like a compliment?", "Whispered just to me", "Said in front of friends", "What’s a compliment you still remember years later?",
    "I love it when you lean in and say something just for me.",
    "Hearing you say that in front of your friends made me smile all night.",
  ],
  [
    "What makes a long week easier?", "Help with a task", "An hour together", "Which part of your week could use a little more company?",
    "Could you take care of dinner tonight? That would give me some breathing room.",
    "Can we put our phones away and have an hour just for us tonight?",
  ],
  [
    "Which would you rather share?", "A playlist", "A favorite meal", "What song or dish tells a story about where you grew up?",
    "Send me a song from a time in your life I missed. I'll send you one too.",
    "Want to make a dish you grew up eating together this weekend?",
  ],
  [
    "When do you talk most easily?", "Walking side by side", "Across a table", "What’s one question you’d like to be asked on your next date?",
    "Want to walk with me? I find it easier to talk when we're moving.",
    "Can we sit down over coffee? I'd love a chance to really catch up.",
  ],
];

type Round = { index: number; answers: string };
function currentRound(): Round {
  const invite = location.hash.match(/^#q(\d{1,3})-([12]{1,2})$/);
  if (invite && Number(invite[1]) < questions.length) {
    return { index: Number(invite[1]), answers: invite[2] };
  }
  return { index: weeklyIndex(), answers: "" };
}

function weeklyIndex() {
  const monday = Date.UTC(2026, 0, 5);
  const week = Math.floor((Date.now() - monday) / 604800000);
  return ((week % questions.length) + questions.length) % questions.length;
}

export function WeeklyPrompt() {
  const [index, setIndex] = useState<number>();
  const [choice, setChoice] = useState<1 | 2>();
  useEffect(() => setIndex(weeklyIndex()), []);
  if (index === undefined) return <section id="weekly" className="weekly-prompt" aria-busy="true" />;
  function answer(value: 1 | 2) {
    if (!choice) track("weekly_answer");
    setChoice(value);
  }
  const [question, first, second, , firstLine, secondLine] = questions[index];
  return (
    <section className="weekly-prompt" id="weekly" aria-labelledby="weekly-title">
      <div className="weekly-content">
        <p className="eyebrow">This week’s question for two</p>
        <h2 id="weekly-title">{question}</h2>
        <p className="weekly-hint">Pick one for a way to say it. No birthdays needed.</p>
        <div className="weekly-options">
          <button type="button" aria-pressed={choice === 1} onClick={() => answer(1)}>{first}</button>
          <button type="button" aria-pressed={choice === 2} onClick={() => answer(2)}>{second}</button>
        </div>
        <div aria-live="polite">
          {choice && <div className="weekly-reply">
            <p>“{choice === 1 ? firstLine : secondLine}”</p>
            <CopyLinkButton key={choice} url={`${location.origin}/this-week#q${index}-${choice}`} label="Copy invite link" />
            <small>Send it to compare answers. Anyone with the link can see your choice.</small>
          </div>}
        </div>
      </div>
      <div className="weekly-art" aria-hidden="true">
        <img loading="lazy" src="/pop-heart.webp" alt="" />
        <img loading="lazy" src="/pop-glint.webp" alt="" />
        <img loading="lazy" src="/pop-glint.webp" alt="" />
      </div>
    </section>
  );
}

export function WeeklyQuestion() {
  const [round, setRound] = useState<Round>();
  const [choice, setChoice] = useState("");
  useEffect(() => {
    function load() {
      setRound(currentRound());
      setChoice("");
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  if (!round) return (
    <section className="text-center">
      <h1 className="font-serif text-4xl">This week’s question for two</h1>
      <p role="status">Finding your question…</p>
    </section>
  );
  const card = questions[round.index];
  const answers = round.answers + choice;
  const complete = answers.length === 2;
  const same = answers[0] === answers[1];
  const url = new URL("/this-week", location.origin);
  url.hash = "q" + round.index + "-" + answers;
  return (
    <section className="weekly-invite mx-auto max-w-xl rounded-3xl p-6 text-center sm:p-12">
      <img className="mx-auto mb-3" src="/pop-heart.webp" alt="" width="78" height="78" />
      <p className="eyebrow text-wine">{round.answers ? "A question for two" : "This week’s question"}</p>
      <h1 className="my-6 text-balance font-serif text-4xl leading-none sm:text-5xl">{card[0]}</h1>
      <div aria-live="polite">
        {complete ? (
          <>
            <h2 className="font-serif text-3xl text-wine">{same ? "You picked the same thing" : "Two ways to feel close"}</h2>
            <dl className="weekly-comparison">
              <div>
                <dt>{same ? "Both picked" : choice ? "They picked" : "First pick"}</dt>
                <dd>{card[Number(answers[0])]}</dd>
              </div>
              {!same && <div>
                <dt>{choice ? "You picked" : "Second pick"}</dt>
                <dd>{card[Number(answers[1])]}</dd>
              </div>}
            </dl>
            <p className="mb-5 text-lg">{card[3]}</p>
          </>
        ) : choice ? (
          <p className="my-5 font-serif text-3xl text-wine">“{card[3 + Number(choice)]}”</p>
        ) : (
          <>
            <p className="text-sm text-muted">{round.answers ? "Pick your answer to reveal their choice." : "Pick one, then invite someone to compare."}</p>
            <div className="weekly-options my-6">
              {[1, 2].map(n => <button key={n} type="button" onClick={() => {
                setChoice(String(n));
                track("weekly_answer");
              }}>{card[n]}</button>)}
            </div>
          </>
        )}
        {choice && <>
          <div className="weekly-reply">
            <CopyLinkButton url={url.href} label={complete ? "Copy result link" : "Copy invite link"} />
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{complete ? "Send it back so you can both see the result." : "Send the link to let them answer. Ask them to send the result back."} Anyone with the link can see {complete ? "both choices" : "your choice"}.</p>
          <button type="button" className="mt-2 min-h-11 text-sm underline" onClick={() => setChoice("")}>Change my choice</button>
        </>}
      </div>
      <div className="mt-6 border-t border-wine/15 pt-5 text-sm text-muted">
        {round.answers ? <a href="/this-week" className="text-wine underline">Start this week’s question</a> : "A new question every Monday · No birthdays needed"}
        <Link href="/relationships#reading" className="mt-4 block text-wine underline underline-offset-4">Find your relationship type →</Link>
      </div>
    </section>
  );
}
