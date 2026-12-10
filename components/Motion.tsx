"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

/* ---------------------------------------------------------------------------
 * Reveal — scroll-triggered entrance with a Jitter-style overshoot settle.
 *
 * Progressive enhancement: the data-reveal attribute is only added after the
 * component mounts, so server-rendered HTML (and no-JS users) always ship with
 * visible content. Below the fold the hide→reveal happens off-screen, so there
 * is no visible flash. Honors prefers-reduced-motion.
 * ------------------------------------------------------------------------- */
type RevealVariant = "up" | "fade";

export function Reveal({
  children,
  delay = 0,
  variant = "up",
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  variant?: RevealVariant;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}) {
  const ref = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setMounted(true);
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Comp = Tag as "div";
  return (
    <Comp
      // @ts-expect-error — ref union across intrinsic elements; only div is used in practice
      ref={ref}
      data-reveal={mounted ? "true" : undefined}
      data-revealed={shown ? "true" : undefined}
      data-variant={variant}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={className}
    >
      {children}
    </Comp>
  );
}

/* ---------------------------------------------------------------------------
 * MaskedText — splits a line into words that rise from behind a clip line.
 * Pass `autoplay` for above-the-fold headlines (plays on load via pure CSS,
 * no JS dependency). Otherwise scroll-triggered.
 * ------------------------------------------------------------------------- */
export function MaskedText({
  text,
  delay = 0,
  stagger = 85,
  autoplay = false,
  className = "",
}: {
  text: string;
  delay?: number;
  stagger?: number;
  autoplay?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (autoplay) return;
    setMounted(true);
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  const words = text.split(" ");

  return (
    <span
      ref={ref}
      className={className}
      data-mask={!autoplay && mounted ? "true" : undefined}
      data-mask-shown={!autoplay && shown ? "true" : undefined}
    >
      {words.map((word, i) => (
        <Fragment key={i}>
          <span
            className={`mask-word${autoplay ? " mask-autoplay" : ""}`}
            style={
              autoplay
                ? { animationDelay: `${delay + i * stagger}ms` }
                : { transitionDelay: `${delay + i * stagger}ms` }
            }
          >
            <span className="mask-word-inner">{word}</span>
          </span>
          {/* plain space between words — sits outside the mask so it's
              always visible, never animated, and present for no-JS users */}
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * TiltCard — subdued cursor-reactive tilt (Lando Norris, dialed way down).
 * Max a few degrees; no tilt on touch or reduced-motion.
 * ------------------------------------------------------------------------- */
export function TiltCard({
  children,
  className = "",
  max = 3,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-py * max}deg) rotateY(${
      px * max
    }deg)`;
  }

  function handleLeave() {
    const el = ref.current;
    if (el) el.style.transform = "";
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      style={{ transition: "transform 0.45s cubic-bezier(0.33,1,0.68,1)" }}
    >
      {children}
    </div>
  );
}
