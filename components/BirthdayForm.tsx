"use client";

import { useEffect, useRef, useState } from "react";
import { solarSign } from "@/lib/birthday-reading";
import { isRealDate, usesDayFirst, displayBirthday, birthdayISO } from "@/lib/birth-date";
import { track } from "@/lib/track";
import type { Topic } from "@/lib/topics";

const storageKey = "between-stars-birthdays";

export function saveBirthdays(first: string, second: string, topic?: Topic) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ dates: [first, second], topic }));
  } catch {
    // An in-app browser can disable storage. Manual entry still works.
  }
}

export function useBirthdays() {
  const [values, setValues] = useState(["", ""]);
  const [errors, setErrors] = useState([false, false]);
  const [dayFirst, setDayFirst] = useState(false);
  const first = birthdayISO(values[0], dayFirst);
  const second = birthdayISO(values[1], dayFirst);
  const signs = [first, second].map(date => isRealDate(date) ? solarSign(date) : null);
  useEffect(() => {
    const localOrder = usesDayFirst(navigator.language);
    setDayFirst(localOrder);
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      const dates = saved?.dates;
      if (Array.isArray(dates) && dates.length === 2 && isRealDate(dates[0]) && (dates[1] === "" || isRealDate(dates[1]))) {
        setValues(dates.map(date => displayBirthday(date, localOrder)));
      }
    } catch {
      // An in-app browser can disable storage.
    }
  }, []);

  function save(topic?: Topic) {
    saveBirthdays(first, second, topic);
  }

  function forget() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Storage is optional.
    }
  }

  return { dayFirst, values, setValues, errors, setErrors, first, second, signs, save, forget };
}

export function BirthdayForm({ dates, onResult, moon = false, children }: {
  children?: React.ReactNode;
  dates: ReturnType<typeof useBirthdays>;
  onResult: () => void;
  moon?: boolean;
}) {
  const { first, second, values, setValues, errors, setErrors, signs } = dates;
  const placeholder = dates.dayFirst ? "DD/MM/YYYY" : "MM/DD/YYYY";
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
              placeholder={placeholder} aria-invalid={errors[i]} aria-describedby={errors[i] ? "date-error" : undefined}
              onChange={event => {
                start();
                dates.forget();
                const updated = displayBirthday(event.target.value, dates.dayFirst);
                setValues(values.map((v, j) => i === j ? updated : v));
                setErrors(errors.map((err, j) => i === j ? false : err));
              }} />
            <span className={i ? "moon-icon" : "sun-icon"} aria-hidden="true">{i ? "☾" : "☼"}</span>
          </span>
        </label>)}
      </div>
      {errors.some(Boolean) && <p role="alert" id="date-error">Use {placeholder} for each birthday, from 1900 through today.</p>}
      {children}
      <button className="sky-action" type="submit">{moon ? "Reveal our moons" : "Explore us"} <span aria-hidden="true">→</span></button>
    </form>
  );
}
