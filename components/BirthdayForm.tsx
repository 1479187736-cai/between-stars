"use client";

import { useEffect, useRef, useState } from "react";
import { solarSign } from "@/lib/birthday-reading";
import { isRealDate } from "@/lib/birth-date";
import { track } from "@/lib/track";
import type { Topic } from "@/lib/topics";

const storageKey = "between-stars-birthdays";

function format(raw: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw.slice(5).replace("-", "/") + "/" + raw.slice(0, 4);
  const parts = raw.trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (parts) return [parts[1].padStart(2, "0"), parts[2].padStart(2, "0"), parts[3]].join("/");
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function iso(value: string) {
  const [month, day, year] = value.split("/");
  return `${year}-${month}-${day}`;
}

export function useBirthdays() {
  const [values, setValues] = useState(["", ""]);
  const [errors, setErrors] = useState([false, false]);
  const first = iso(values[0]);
  const second = iso(values[1]);
  const signs = [first, second].map(date => isRealDate(date) ? solarSign(date) : null);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      if (Array.isArray(saved?.dates) && saved.dates.length === 2 && saved.dates.every(isRealDate)) {
        setValues(saved.dates.map(format));
      }
    } catch {
      // An in-app browser can disable storage.
    }
  }, []);

  function save(topic?: Topic) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ dates: [first, second], topic }));
    } catch {
      // The detailed form also supports manual entry.
    }
  }

  function forget() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Storage is optional.
    }
  }

  return { values, setValues, errors, setErrors, first, second, signs, save, forget };
}

export function BirthdayForm({ dates, onResult, moon = false, children }: {
  children?: React.ReactNode;
  dates: ReturnType<typeof useBirthdays>;
  onResult: () => void;
  moon?: boolean;
}) {
  const { first, second, values, setValues, errors, setErrors, signs } = dates;
  const started = useRef(false);
  function start() {
    if (started.current) return;
    started.current = true;
    track(moon ? "moon_start" : "quick_start");
  }

  function reveal(event: React.FormEvent) {
    event.preventDefault();
    if (values.some(Boolean)) start();
    const invalid = [first, second].map(date => !isRealDate(date));
    setErrors(invalid);
    if (invalid.includes(true)) {
      if (!moon) track("quick_invalid");
      document.getElementById(`birthday-${invalid.indexOf(true)}`)?.focus();
      return;
    }
    onResult();
  }

  return (
    <form className="sky-form" onSubmit={reveal} noValidate>
      <div className="sky-dates">
        {values.map((value, i) => <label key={i}>
          <span className="date-label">
            {i ? "Their birthday" : "Your birthday"}
            <span aria-live="polite">{!moon && signs[i] && (signs[i]?.uncertain ? "≈ " : "")}{!moon && signs[i]?.name}</span>
          </span>
          <span className="date-wrap">
            <input id={`birthday-${i}`} onKeyDown={event => {
                if (event.key === "Enter" && !i) { event.preventDefault(); document.getElementById("birthday-1")?.focus(); }
              }} inputMode="numeric" enterKeyHint={i ? "done" : "next"} aria-label={i ? "Their birthday" : "Your birthday"} autoComplete="off" required value={value}
              placeholder="MM/DD/YYYY" aria-invalid={errors[i]} aria-describedby={errors[i] ? "date-error" : undefined}
              onChange={event => {
                start();
                dates.forget();
                const updated = format(event.target.value);
                setValues(values.map((v, j) => i === j ? updated : v));
                setErrors(errors.map((err, j) => i === j ? false : err));
              }} />
            <span className={i ? "moon-icon" : "sun-icon"} aria-hidden="true">{i ? "☾" : "☼"}</span>
          </span>
        </label>)}
      </div>
      {errors.some(Boolean) && <p role="alert" id="date-error">Use MM/DD/YYYY for each birthday, from 1900 through today.</p>}
      {children}
      <button className="sky-action" type="submit">{moon ? "Reveal our moons" : "Reveal our type"} <span aria-hidden="true">→</span></button>
    </form>
  );
}
