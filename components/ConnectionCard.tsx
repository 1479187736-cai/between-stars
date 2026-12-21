"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { drawMoon } from "@/lib/moon-art";
import type { BirthMoon } from "@/lib/moon";
import type { birthdayReading } from "@/lib/birthday-reading";

type Reading = ReturnType<typeof birthdayReading>;
type Card = {
  kind: "quick" | "zodiac" | "quiz" | "moon";
  title: string;
  subtitle: string;
  message: string;
  moons?: [BirthMoon, BirthMoon];
  tint?: string;
};

async function cardImage(card: Card) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const artNames = { quick: "sun-moon", zodiac: "signs", quiz: "quiz", moon: "luna" };
  const [sky, art] = await Promise.all(["celestial-sky", artNames[card.kind]].map(async name => {
    const img = new Image();
    img.src = "/" + name + ".webp";
    await img.decode();
    return img;
  }));
  await document.fonts.ready;
  const serif = getComputedStyle(document.documentElement).getPropertyValue("--font-serif");
  ctx.drawImage(sky, 0, 0, 1080, 1350);
  ctx.fillStyle = card.tint ?? (card.kind === "zodiac" ? "#083e3b95" : "#110f2455");
  ctx.fillRect(0, 0, 1080, 1350);
  if (card.moons) {
    drawMoon(ctx, art, card.moons[0], 350, 372, 170);
    drawMoon(ctx, art, card.moons[1], 730, 372, 170);
  } else if (card.kind === "quick") {
    ctx.drawImage(art, 0, 182, 1080, 360);
  } else {
    ctx.drawImage(art, 215, 150, 650, 433);
  }
  ctx.strokeStyle = "#eacc9b88";
  ctx.strokeRect(44, 44, 992, 1262);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5d19b";
  ctx.font = "26px sans-serif";
  ctx.fillText("B E T W E E N   S T A R S", 540, 135);
  ctx.font = `600 94px ${serif}, Georgia, serif`;
  ctx.fillStyle = "#fff4e8";
  ctx.fillText(card.title, 540, 655, 910);
  ctx.font = `italic 54px ${serif}, Georgia, serif`;
  ctx.fillStyle = "#f5d19b";
  ctx.fillText(card.subtitle, 540, 740, 890);
  ctx.fillStyle = "#fff4e8";
  ctx.font = `500 44px ${serif}, Georgia, serif`;
  const lines = [""];
  for (const word of card.message.split(" ")) {
    const next = (lines[lines.length - 1] + " " + word).trim();
    if (ctx.measureText(next).width > 825) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((line, i) => ctx.fillText(line, 540, 975 + (i - (lines.length - 1) / 2) * 53));
  ctx.font = "27px sans-serif";
  ctx.fillStyle = "#f5d19b";
  ctx.fillText("betweenstars.cc", 540, 1230);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/png"));
}

export function ConnectionCard({ reading, zodiac }: { reading: Reading; zodiac?: boolean }) {
  return <ShareCard kind={zodiac ? "zodiac" : "quick"} title={reading.a + " & " + reading.b}
    subtitle={reading.title} message={reading.lead} />;
}

export function ShareCard(card: Card) {
  const [state, setState] = useState<"ready" | "saving" | "error">("ready");
  async function save() {
    setState("saving");
    try {
      const file = new File([await cardImage(card)], "between-stars.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      }
      track(card.kind + "_share");
      setState("ready");
    } catch (error) {
      setState(error instanceof Error && error.name === "AbortError" ? "ready" : "error");
    }
  }
  return <button type="button" className="sky-link" disabled={state === "saving"} onClick={save}>
    {state === "saving" ? "Drawing your card…" : state === "error" ? "Couldn’t save. Try again" : "Share or save card"}
  </button>;
}
