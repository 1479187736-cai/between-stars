"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { types } from "@/lib/connection";
import { TypeEmblem } from "./TypeEmblem";
import { CopyLinkButton } from "./CopyLinkButton";

// Invitations use stable indices. Append new questions so older links always reveal the same choice.
const questions = [
  ["A tough day ends. What would feel like love?", "Let me talk it out", "Sit quietly with me", "What’s one sign you’re ready to talk?"],
  ["We have a free evening. Who picks the plan?", "Surprise me", "Let’s choose together", "What’s one thing you’d love to try together for the first time?"],
  ["Which message would you save?", "This made me think of you", "I’m proud of you", "What’s the last little thing that reminded you of each other?"],
  ["We disagree. What helps first?", "A little space", "A few reassuring words", "How could you ask for a pause and still signal you care?"],
  ["What would you keep from a great date?", "A photo of us", "A joke only we get", "If you could replay ten seconds of a day together, which ten?"],
  ["What makes you feel remembered?", "A tiny detail brought up later", "A plan made just for me", "What small detail about you would be lovely to have someone remember?"],
  ["What sounds like the better Sunday?", "A new corner of town", "Our favorite familiar place", "Where could you go that offers a little of both?"],
  ["What’s your kind of goodnight?", "A sleepy phone call", "A message to wake up to", "What time of day do you most like hearing from each other?"],
  ["How do you like a compliment?", "Whispered just to me", "Said in front of friends", "What’s a compliment you still remember years later?"],
  ["What makes a long week easier?", "Help with a task", "An hour together", "Which part of your week could use a little more company?"],
  ["Which would you rather share?", "A playlist", "A favorite meal", "What song or dish tells a story about where you grew up?"],
  ["When do you talk most easily?", "Walking side by side", "Across a table", "What’s one question you’d like to be asked on your next date?"],
];

type Round = { index: number; answers: string };
function currentRound(): Round {
  const invite = location.hash.match(/^#q(\d{1,3})-([12]{1,2})$/);
  if (invite && Number(invite[1]) < questions.length) {
    return { index: Number(invite[1]), answers: invite[2] };
  }
  const monday = Date.UTC(2026, 0, 5);
  const week = Math.floor((Date.now() - monday) / 604800000);
  return { index: ((week % questions.length) + questions.length) % questions.length, answers: "" };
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
    <section className="mx-auto max-w-xl rounded-3xl border border-wine/15 bg-paper p-6 text-center shadow-sm sm:p-12">
      <div className="mb-4 text-5xl text-wine" aria-hidden="true"><TypeEmblem mark={types.mirror.mark} /></div>
      <p className="eyebrow text-wine">{round.answers ? "A question for two" : "This week’s question"}</p>
      <h1 className="my-6 text-balance font-serif text-4xl leading-none sm:text-5xl">{card[0]}</h1>
      <div aria-live="polite">
        {complete ? (
          <>
            <h2 className="font-serif text-3xl text-wine">{same ? "You picked the same thing" : "Two ways to feel close"}</h2>
            <p className="my-4">{card[Number(answers[0])]}{!same && <> · {card[Number(answers[1])]}</>}</p>
            <p className="my-6 border-y border-wine/15 py-5 text-lg">{card[3]}</p>
          </>
        ) : choice ? (
          <p className="my-5 font-serif text-3xl text-wine">“{card[Number(choice)]}”</p>
        ) : (
          <>
            <p className="text-sm text-muted">{round.answers ? "Pick your answer to reveal their choice." : "Pick one, then invite someone to compare."}</p>
            <div className="my-6 grid gap-3">
              {[1, 2].map(n => <button key={n} type="button" onClick={() => setChoice(String(n))}
                className="rounded-full border border-wine/30 bg-blush/40 px-4 py-4 font-medium text-wine transition-colors hover:bg-wine hover:text-white">{card[n]}</button>)}
            </div>
          </>
        )}
        {choice && <>
          <CopyLinkButton url={url.href} label={complete ? "Copy result link" : "Copy invite link"} />
          <p className="mt-3 text-sm leading-6 text-muted">{complete ? "Send it back so you can both see the result." : "Send the link to let them answer. Ask them to send the result back."} Anyone with the link can see {complete ? "both choices" : "your choice"}.</p>
          <button type="button" className="mt-2 min-h-11 text-sm text-wine underline" onClick={() => setChoice("")}>Change my choice</button>
        </>}
      </div>
      <div className="mt-6 border-t border-wine/15 pt-5 text-sm text-muted">
        {round.answers ? <a href="/this-week" className="text-wine underline">Start this week’s question</a> : "A new question every Monday · No birthdays needed"}
        <Link href="/relationships#reading" className="mt-4 block text-wine underline underline-offset-4">Find your relationship type →</Link>
      </div>
    </section>
  );
}
