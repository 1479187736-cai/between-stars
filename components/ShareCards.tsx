"use client";

import { useEffect, useRef, useState } from "react";

const BUTTON = "inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors";

export function ShareCards({ squareUrl, storyUrl }: { squareUrl: string; storyUrl?: string }) {
  const [format, setFormat] = useState<"square" | "story">("square");
  const [showNames, setShowNames] = useState(true);
  const isStory = format === "story" && Boolean(storyUrl);
  const base = isStory ? storyUrl! : squareUrl;
  const imageUrl = `${base}${base.includes("?") ? "&" : "?"}names=${showNames ? "1" : "0"}`;
  const previewUrl = `${imageUrl}&preview=1`;
  const [image, setImage] = useState<{ url: string; status: "ready" | "error" } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const previewRef = useRef<HTMLImageElement>(null);
  const src = `${previewUrl}&view=${attempt}`;
  const status = image?.url === src ? image.status : "loading";

  useEffect(() => {
    const preview = previewRef.current;
    if (preview?.complete) setImage({ url: src, status: preview.naturalWidth ? "ready" : "error" });
  }, [src]);

  return (
    <div className="grid min-w-0 gap-5 md:grid-cols-[0.85fr_1.15fr] md:grid-rows-[auto_1fr] md:items-start md:gap-x-10">
      <div className="min-w-0">
        <h2 className="font-serif text-4xl leading-none md:text-5xl">Share cards</h2>
        <div role="group" aria-label="Card format" className="mt-5 flex flex-wrap gap-2">
          {(["square", "story"] as const).filter((option) => option === "square" || storyUrl).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={format === option}
              onClick={() => setFormat(option)}
              className={`${BUTTON} ${format === option ? "border-ink bg-ink text-cream" : "border-ink/25 hover:border-wine hover:text-wine"}`}
            >
              {option === "square" ? "Square · 1:1" : "Story · 9:16"}
            </button>
          ))}
        </div>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ink/85 md:text-[1.0625rem]">
          {isStory ? "A vertical card with highlights from your reading and a question for your Story." : "A card with a line from your reading and a question to send to your person."}
        </p>
        <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={showNames}
            onChange={(event) => setShowNames(event.target.checked)}
            className="h-5 w-5 accent-wine"
          />
          Include our names
        </label>
        <p className="text-sm leading-6 text-muted">These images leave out birth details, contact information, and the private report link.</p>
      </div>

      <div className="flex min-w-0 justify-center border border-ink/10 bg-paper p-3 sm:p-4 md:col-start-2 md:row-span-2 md:row-start-1">
        <div className={`relative flex w-full items-center justify-center bg-cream ${isStory ? "aspect-[9/16] max-w-[320px]" : "aspect-square max-w-[460px]"}`}>
          {status !== "ready" ? (
            <div role="status" className="relative z-10 px-4 text-center text-sm text-muted">
              {status === "error" ? (
                <>
                  <p>We couldn&rsquo;t load this card.</p>
                  <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-2 min-h-11 text-wine underline underline-offset-4">Try again</button>
                </>
              ) : "Loading card preview…"}
            </div>
          ) : null}
          {/* Use the downloadable image itself so the preview always matches the export. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={src}
            ref={previewRef}
            src={src}
            alt={`${isStory ? "Story" : "Square"} share card preview${showNames ? "" : " with names hidden"}`}
            loading="lazy"
            onLoad={() => setImage({ url: src, status: "ready" })}
            onError={() => setImage({ url: src, status: "error" })}
            className={`absolute inset-0 h-full w-full object-contain shadow-soft ${status === "ready" ? "visible" : "invisible"}`}
            width={1080}
            height={isStory ? 1920 : 1080}
          />
        </div>
      </div>
      <div className="md:col-start-1 md:row-start-2">
        {status === "ready" ? (
          <a
            href={`${imageUrl}&download=1`}
            download={`between-stars-${isStory ? "story" : "square"}.png`}
            className={`${BUTTON} w-full border-wine bg-wine text-cream hover:border-ink hover:bg-ink sm:w-auto`}
          >
            Download {isStory ? "Story" : "square"} PNG
          </a>
        ) : (
          <button type="button" disabled className={`${BUTTON} w-full border-ink/15 text-muted sm:w-auto`}>
            Download {isStory ? "Story" : "square"} PNG
          </button>
        )}
      </div>
    </div>
  );
}
