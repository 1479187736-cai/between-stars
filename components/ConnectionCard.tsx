"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { drawMoon } from "@/lib/moon-art";
import type { BirthMoon } from "@/lib/moon";
type Card = {
  kind: "quick" | "zodiac" | "quiz" | "moon" | "chart";
  title: string;
  subtitle: string;
  message: string;
  moons?: [BirthMoon, BirthMoon];
  tint?: string;
  mark?: string;
  points?: { label: string; score: number }[];
};
const formats = { "4:5": 1350, "9:16": 1920, "1:1": 1080 };
const themes = { Rose: "#fff4f3", Midnight: "#12112970", Merlot: "#580d29b8", Evergreen: "#003d3dc4" };

async function cardImage(card: Card, height: number, theme: keyof typeof themes) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const rose = theme === "Rose";
  const layers = [rose ? "glass-orbit" : "celestial-sky"];
  if (card.kind === "moon" || card.kind === "quiz") layers.push(card.kind === "moon" ? "luna" : "quiz");
  const [sky, art] = await Promise.all(
    layers.map(async (name) => {
      const img = new Image();
      img.src = `/${name}.webp`;
      await img.decode();
      return img;
    }),
  );
  await document.fonts.ready;
  const serif = getComputedStyle(document.documentElement).getPropertyValue("--font-serif");
  if (rose) {
    ctx.fillStyle = themes.Rose;
    ctx.fillRect(0, 0, 1080, height);
  } else {
    ctx.drawImage(sky, 0, 0, 1080, height);
    ctx.fillStyle = theme === "Midnight" && card.tint ? card.tint : themes[theme];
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
  } else {
    const ratio = art.naturalWidth / art.naturalHeight;
    const h = Math.min(380, height * 0.29);
    ctx.drawImage(art, 540 - (h * ratio) / 2, y - h / 2, h * ratio, h);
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
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}

export function ShareCard(card: Card) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(1350);
  const supportsRose = card.kind === "quick" || card.kind === "chart";
  const [theme, setTheme] = useState<keyof typeof themes>(supportsRose ? "Rose" : "Midnight");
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
            onChange={(e) => setTheme(e.target.value as keyof typeof themes)}
          >
            {Object.keys(themes).filter((name) => supportsRose || name !== "Rose").map((t) => (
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
