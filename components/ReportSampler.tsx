"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/track";

const pages = [
  ["The chart", "Maya and Theo’s chart, overall score and a question to start with."],
  ["Six themes", "Attraction scores 94. Emotional connection has a prompt only because no angle matched."],
  ["Three angles", "See which planets form each angle and how it might show up between two people."],
  ["What to try", "Three small experiments and a card to share without birth details."],
];

export function ReportSampler({ compact = false }: { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);

  function show(page: number) {
    setIndex((page + pages.length) % pages.length);
    setZoom(false);
    if (!dialog.current?.open) {
      dialog.current?.showModal();
      track(compact ? "offer_sample_open" : "home_sample_open");
    }
  }

  const controls = (
    <div className="sample-controls">
      <button type="button" aria-label="Previous page" onClick={() => show(index - 1)}>←</button>
      <span aria-live="polite">{index + 1} / {pages.length} · {pages[index][0]}</span>
      <button type="button" aria-label="Next page" onClick={() => show(index + 1)}>→</button>
    </div>
  );
  return (
    <div className={`report-sampler${compact ? " compact" : ""}`}>
      <button type="button" className="sample-open" onClick={() => show(0)} aria-haspopup="dialog">
        {!compact && <img src="/sample-1.webp" width="1075" height="1520" loading="lazy" alt="Maya and Theo’s sample report cover" />}
        <span>{compact ? "View a sample report" : "Preview Maya & Theo’s report"} <span aria-hidden="true">↗</span></span>
      </button>
      <dialog ref={dialog} className="pdf-viewer" aria-label="Maya and Theo’s sample PDF"
        onKeyDown={event => {
          if (event.key === "ArrowLeft") show(index - 1);
          if (event.key === "ArrowRight") show(index + 1);
        }}>
        <div className="pdf-top">
          <a href="/api/sample/pdf" download>Download PDF ↓</a>
          <button type="button" className="pdf-zoom" onClick={() => setZoom(!zoom)}>{zoom ? "Fit page" : "Zoom in"}</button>
          <button type="button" aria-label="Close sample" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="pdf-paper" key={index} data-zoom={zoom}
          onTouchStart={event => {
            const touch = event.touches[0];
            start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={event => {
            const origin = start.current;
            start.current = null;
            if (zoom || !origin) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - origin.x;
            const dy = touch.clientY - origin.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
          }}>
          <button type="button" aria-label={zoom ? "Zoom out" : "Zoom in"} onClick={() => setZoom(!zoom)}>
            <img src={`/sample-${index + 1}.webp`} width="1075" height="1520" alt={pages[index][1]} />
          </button>
        </div>
        {controls}
        <p>{pages[index][1]}</p>
        <button type="button" className="sample-return" onClick={() => dialog.current?.close()}>
          {compact ? "Back to my reading" : "Back to Between Stars"}
        </button>
      </dialog>
    </div>
  );
}
