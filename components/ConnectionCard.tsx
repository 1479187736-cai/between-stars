"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { drawMoon } from "@/lib/moon-art";
import type { BirthMoon } from "@/lib/moon";
type Card = {
  kind: "quick" | "zodiac" | "quiz" | "portrait" | "moon" | "chart" | "oracle";
  charm?: "jade" | "knot" | "lotus";
  title: string;
  subtitle: string;
  message: string;
  hue?: number;
  moons?: [BirthMoon, BirthMoon];
  mark?: string;
  points?: { label: string; score: number }[];
};
const formats = { "4:5": 1350, "9:16": 1920, "1:1": 1080 };
const themes = { Rose: "#fff4f3", Midnight: "#12112970", Merlot: "#580d29b8", Evergreen: "#003d3dc4" };

const personalThemes = { Lilac: "#c8b3ff", Candy: "#ffb6d5", Mint: "#9feacb" };
type Theme = keyof typeof themes | keyof typeof personalThemes;

async function asset(name: string) {
  const img = new Image();
  img.src = `/${name}.webp`;
  await img.decode();
  return img;
}

async function drawPortrait(ctx: CanvasRenderingContext2D, card: Card, height: number, color: string) {
  const [art, glint] = await Promise.all([
    asset(card.charm ? `oracle-${card.charm}` : card.kind === "quiz" ? "pop-heart" : "pop-star"),
    asset("pop-glint"),
    document.fonts.ready,
  ]);
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-sans");
  const gradient = ctx.createLinearGradient(0, 0, 320, height);
  gradient.addColorStop(0, "#fffbf9");
  gradient.addColorStop(.43, color);
  gradient.addColorStop(1, "#fffaff");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, height);
  ctx.save();
  ctx.translate(540, height * .29);
  ctx.rotate(.16);
  const width = Math.min(height * .32, 550);
  const artHeight = width * art.naturalHeight / art.naturalWidth;
  ctx.filter = "hue-rotate(" + (card.hue ?? 0) + "deg)";
  ctx.drawImage(art, -width / 2, -artHeight / 2, width, artHeight);
  ctx.restore();
  ctx.drawImage(glint, 123, height * .17, 150, 150);
  ctx.drawImage(glint, 794, height * .32, 110, 110);
  ctx.fillStyle = "#17141f";
  ctx.textAlign = "center";
  ctx.font = "800 42px " + font;
  ctx.fillText("Between Stars", 540, height * .09);
  ctx.letterSpacing = "-4px";
  ctx.font = "830 88px " + font;
  ctx.fillText(card.title, 540, height * .55, 946);
  ctx.letterSpacing = "0px";
  ctx.font = "620 39px " + font;
  ctx.fillText(card.subtitle, 540, height * .62, 925);
  ctx.fillStyle = "#302538";
  const lines = [""];
  ctx.font = "500 42px " + font;
  for (const word of card.message.split(" ")) {
    const next = (lines[lines.length - 1] + " " + word).trim();
    if (ctx.measureText(next).width > 885) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  const lineHeight = Math.min(56, height * .215 / lines.length);
  ctx.font = "500 " + Math.round(lineHeight * .76) + "px " + font;
  lines.forEach((line, i) => ctx.fillText(line, 540, height * .765 + (i - (lines.length - 1) / 2) * lineHeight));
  ctx.font = "650 32px " + font;
  ctx.fillText("betweenstars.cc", 540, height * .94);
}

async function cardImage(card: Card, height: number, theme: Theme) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  if (theme === "Lilac" || theme === "Candy" || theme === "Mint") {
    await drawPortrait(ctx, card, height, personalThemes[theme]);
  } else {
    await drawPair(ctx, card, height, theme);
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}

async function drawPair(ctx: CanvasRenderingContext2D, card: Card, height: number, theme: keyof typeof themes) {
  const rose = theme === "Rose";
  const layers = [rose ? "glass-orbit" : "celestial-sky"];
  if (card.moons) layers.push("luna");
  const [sky, art] = await Promise.all(layers.map(asset));
  await document.fonts.ready;
  const serif = getComputedStyle(document.documentElement).getPropertyValue("--font-serif");
  if (rose) {
    ctx.fillStyle = themes.Rose;
    ctx.fillRect(0, 0, 1080, height);
  } else {
    ctx.drawImage(sky, 0, 0, 1080, height);
    ctx.fillStyle = themes[theme];
    ctx.fillRect(0, 0, 1080, height);
    ctx.strokeStyle = "#eacc9b88";
    ctx.strokeRect(38, 38, 1004, height - 76);
  }
  ctx.textAlign = "center";
  const accent = rose ? "#b42349" : "#ffdaa6",
    ink = rose ? "#281825" : "#fff7ee";
  ctx.fillStyle = accent;
  ctx.font = "26px sans-serif";
  ctx.fillText("B E T W E E N   S T A R S", 540, height * 0.105);
  const y = height * 0.29,
    size = Math.min(174, height * 0.117);
  if (card.moons) {
    drawMoon(ctx, art, card.moons[0], 540 - size - 18, y, size);
    drawMoon(ctx, art, card.moons[1], 540 + size + 18, y, size);
  } else if (rose && card.mark) {
    const width = size * 3.55;
    ctx.drawImage(sky, 540 - width / 2, y - width * 0.39, width, width * 0.78);
  } else if (card.mark) {
    // Use the same engraved mark as the field guide, independent of system symbol fonts.
    ctx.save();
    ctx.translate(540, y);
    ctx.strokeStyle = accent;
    for (const r of [size, size * 0.93]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.lineWidth = r === size ? 2 : 1;
      ctx.stroke();
    }
    for (let i = 0; i < 48; i++) {
      ctx.rotate(Math.PI / 24);
      ctx.beginPath();
      ctx.moveTo(0, size);
      ctx.lineTo(0, size + (i % 6 ? 5 : 15));
      ctx.stroke();
    }
    ctx.scale(size / 23, size / 23);
    ctx.translate(-16, -16);
    ctx.lineWidth = 0.85;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.stroke(new Path2D(card.mark));
    ctx.restore();
  } else if (card.points) {
    card.points.forEach((point, index) => {
      const x = index ? 755 : 325;
      ctx.font = `600 154px ${serif}, Georgia, serif`;
      ctx.fillStyle = ink;
      ctx.fillText(String(point.score), x, y + 2);
      ctx.font = "34px sans-serif";
      ctx.fillStyle = accent;
      ctx.fillText(point.label, x, y + 96, 395);
    });
  }
  ctx.fillStyle = ink;
  ctx.font = `600 93px ${serif}, Georgia, serif`;
  ctx.fillText(card.title, 540, height * 0.51, 920);
  ctx.fillStyle = accent;
  ctx.font = `italic 52px ${serif}, Georgia, serif`;
  ctx.fillText(card.subtitle, 540, height * 0.585, 900);
  ctx.fillStyle = ink;
  let lines: string[] = [],
    sizePx = 50;
  do {
    sizePx -= 2;
    lines = [""];
    ctx.font = `500 ${sizePx}px ${serif}, Georgia, serif`;
    for (const word of card.message.split(" ")) {
      const next = (lines[lines.length - 1] + " " + word).trim();
      if (ctx.measureText(next).width > 850) lines.push(word);
      else lines[lines.length - 1] = next;
    }
  } while (sizePx > 24 && lines.length * sizePx * 1.2 > height * 0.23);
  lines.forEach((line, i) =>
    ctx.fillText(line, 540, height * 0.75 + (i - (lines.length - 1) / 2) * sizePx * 1.2, 880),
  );
  ctx.font = "29px sans-serif";
  ctx.fillStyle = accent;
  ctx.fillText("betweenstars.cc", 540, height * 0.92);
}

export function ShareCard(card: Card) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(1350);
  const supportsRose = card.kind === "quick" || card.kind === "chart";
  const personal = card.kind === "portrait" || card.kind === "quiz" || card.kind === "oracle";
  const palette = personal ? personalThemes : themes;
  const initialTheme = card.kind === "quiz" ? "Candy" : "Lilac";
  const [theme, setTheme] = useState<Theme>(personal ? initialTheme : supportsRose ? "Rose" : "Midnight");
  const [image, setImage] = useState<{ file: File; url: string }>();
  const [error, setError] = useState(false);
  const data = JSON.stringify(card);
  useEffect(() => {
    if (!open) return;
    let cancelled = false,
      url = "";
    setImage(undefined);
    setError(false);
    cardImage(JSON.parse(data), height, theme)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImage({ file: new File([blob], "between-stars.png", { type: "image/png" }), url });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, data, height, theme]);
  function record(action: "download" | "native") {
    track(`${card.kind}_share`);
    track(`card_${action}`);
  }
  async function send() {
    if (!image) return;
    try {
      await navigator.share({ files: [image.file] });
      record("native");
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setError(true);
    }
  }
  return (
    <>
      <button
        type="button"
        className="sky-link"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        Share or save card
      </button>
      <dialog
        ref={ref}
        aria-label="Create a share card"
        className="card-studio"
        onClose={() => {
          setOpen(false);
          setImage(undefined);
        }}
      >
        <div>
          <strong>Your share card</strong>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close">
            ×
          </button>
        </div>
        {image ? (
          <img src={image.url} alt={`${card.title} card preview`} />
        ) : (
          !error && <p>Drawing your card…</p>
        )}
        <div>
          {Object.entries(formats).map(([label, h]) => (
            <button type="button" key={label} aria-pressed={height === h} onClick={() => setHeight(h)}>
              {label}
            </button>
          ))}
          <select
            aria-label="Color theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
          >
            {Object.keys(palette).filter((name) => supportsRose || name !== "Rose").map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <p>No names, birth dates or locations.</p>
        {error && <p role="alert">Couldn’t create or share the card. Try another format or save the image.</p>}
        {image && (
          <div>
            <a href={image.url} download={image.file.name} onClick={() => record("download")}>
              Save PNG
            </a>
            {navigator.canShare?.({ files: [image.file] }) && (
              <button type="button" onClick={send}>
                Share
              </button>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
