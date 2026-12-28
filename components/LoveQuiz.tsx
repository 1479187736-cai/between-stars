"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { questions, portrait } from "@/lib/love-quiz";
import { track } from "@/lib/track";
import { ShareCard } from "./ConnectionCard";

export function LoveQuiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = answers.length;
  const question = questions[step];
  const result = step === questions.length ? portrait(answers) : null;

  function update(next: number[]) {
    if (step === 0 && next.length === 1) track("quiz_start");
    if (next.length === questions.length) track("quiz_result");
    setAnswers(next);
    heading.current?.focus();
  }

  return <div className="instrument love-quiz">
    <div className="tool-art quiz" aria-hidden="true" />
    <p className="engraved">Love personality quiz</p>
    <h1 tabIndex={-1} ref={heading} aria-live="polite">{result ? result.title : question.prompt}</h1>
    {result ? <div className="portrait">
      <p className="sky-kicker">{result.traits}</p>
      <p className="tool-lead">{result.description}</p>
      <details className="basis quiz-basis">
        <summary>How your 9 answers led here</summary>
        <p>Three questions cover each preference. Two matching choices are enough to pick a side. The three preferences combine into one of eight portraits.</p>
        {result.breakdown.map(({ trait, count, examples }) => <div key={trait}>
          <strong>{trait} · {count} of 3</strong>
          {examples.map(choice => <p key={choice}>“{choice}”</p>)}
        </div>)}
      </details>
      <h2>Try this</h2>
      <p className="tool-lead">{result.advice}</p>
      <div className="sky-tools">
        <ShareCard kind="quiz" title={result.title} subtitle={result.traits} message={result.description} />
        <button className="sky-link" onClick={() => update([])}>Take it again</button>
      </div>
      <Link href="/myself" className="sky-action">Explore my star portrait <span aria-hidden="true">→</span></Link>
    </div> : <>
      <div className="answers" key={step}>
        {question.choices.map((choice, i) => <button key={choice} onClick={() => update([...answers, i])}>
          {choice} <span aria-hidden="true">→</span>
        </button>)}
      </div>
      <div className="quiz-progress">
        <button disabled={!step} onClick={() => update(answers.slice(0, -1))}>← Back</button>
        <progress value={step + 1} max={questions.length} aria-label="Question" />
        <span>{step + 1} of {questions.length}</span>
      </div>
      <p className="sky-note">Pick the answer that sounds most like you. Your answers stay on this page.</p>
    </>}
  </div>;
}
