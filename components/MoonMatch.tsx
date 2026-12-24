"use client";

import { useEffect, useRef, useState } from "react";
import { birthMoon, moonStory, type BirthMoon } from "@/lib/moon";
import { drawMoon } from "@/lib/moon-art";
import { track } from "@/lib/track";
import { BirthdayForm, useBirthdays } from "./BirthdayForm";
import { ShareCard } from "./ConnectionCard";
import { CreateLink } from "./CreateLink";

function Disc({ moon, label }: { moon: BirthMoon; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      drawMoon(ctx, img, moon, 256, 256, 252);
    };
    img.src = "/luna.webp";
    return () => { img.onload = null; };
  }, [moon]);
  return <figure>
    <canvas ref={canvas} width="512" height="512" aria-hidden="true" />
    <figcaption><span>{label}</span>{moon.phase}<small>{Math.round(moon.fraction * 100)}% illuminated</small></figcaption>
  </figure>;
}

export function MoonMatch() {
  const dates = useBirthdays();
  const [moons, setMoons] = useState<[BirthMoon, BirthMoon]>();
  const title = useRef<HTMLHeadingElement>(null);
  const story = moons && moonStory(...moons);

  function reveal() {
    setMoons([birthMoon(dates.first), birthMoon(dates.second)]);
    dates.save();
    track("moon_result");
    title.current?.focus();
  }

  return <div className="instrument">
    {!moons && <div className="tool-art moon" aria-hidden="true" />}
    <h1 ref={title} tabIndex={-1}>Moon phase <em>match</em></h1>
    {moons && story ? <>
      <div className="discs">
        <Disc moon={moons[0]} label="Your moon" />
        <Disc moon={moons[1]} label="Their moon" />
      </div>
      <h2>{story.title}</h2>
      <p className="tool-lead">{story.message}</p>
      <div className="sky-tools">
        <ShareCard kind="moon" moons={moons} title={story.title} subtitle={moons.map(m => m.phase).join(" & ")} message={story.message} />
        <button className="sky-link" onClick={() => {
          setMoons(undefined);
          dates.forget();
          title.current?.focus();
        }}>Edit birthdays</button>
      </div>
      <CreateLink className="sky-action" fromBirthdays>Compare our birth charts free <span aria-hidden="true">→</span></CreateLink>
    </> : <>
      <p className="tool-lead">Put your birthdays side by side to see how the Moon looked on each day.</p>
      <BirthdayForm dates={dates} moon onResult={reveal} />
    </>}
    <p className="sky-note">Phases estimated at noon UTC. Your dates stay in this tab until you submit a chart preview.</p>
  </div>;
}
